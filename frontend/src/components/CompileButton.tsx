import { useState } from 'react';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Loader2, Download, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useProjectStore } from '@/stores/projectStore';
import { useCompileStore } from '@/stores/compileStore';
import { compileService } from '@/services/compileService';
import { codeGenerator } from '@/services/codeGenerator';

export function CompileButton() {
  const { currentProject } = useProjectStore();
  const { currentJob, setJob, updateJobStatus } = useCompileStore();
  const [showDialog, setShowDialog] = useState(false);

  const handleCompile = async () => {
    if (!currentProject) return;

    setShowDialog(true);

    // Use the current code, or generate from blocks if code is empty
    let codeToCompile = currentProject.code || '';
    if (!codeToCompile && currentProject.blocks && currentProject.blocks.length > 0) {
      codeToCompile = codeGenerator.generateFromBlocks(currentProject.blocks);
    }

    if (!codeToCompile || codeToCompile.trim() === '') {
      updateJobStatus('failed', undefined, 'No code to compile');
      return;
    }

    try {
      const job = await compileService.compile(codeToCompile);
      setJob(job);

      // Poll for status
      const pollStatus = async () => {
        try {
          const updatedJob = await compileService.getStatus(job.id);
          updateJobStatus(updatedJob.status, updatedJob.hexUrl, updatedJob.error);

          if (updatedJob.status === 'running' || updatedJob.status === 'queued') {
            setTimeout(pollStatus, 2000);
          }
        } catch (error) {
          updateJobStatus('failed', undefined, (error as Error).message);
        }
      };

      pollStatus();
    } catch (error) {
      updateJobStatus('failed', undefined, (error as Error).message);
    }
  };

  const handleDownloadHex = async () => {
    if (!currentJob?.hexUrl) return;

    try {
      const hexId = currentJob.hexUrl.split('/').pop() || '';
      const blob = await compileService.downloadHex(hexId);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${currentProject?.name || 'digispark'}.hex`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Failed to download HEX:', error);
    }
  };

  return (
    <>
      <Button onClick={handleCompile} disabled={!currentProject}>
        Compile
      </Button>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Compilation Status</DialogTitle>
            <DialogDescription>
              {currentJob?.status === 'queued' && 'Your code is queued for compilation...'}
              {currentJob?.status === 'running' && 'Compiling your code...'}
              {currentJob?.status === 'success' && 'Compilation successful!'}
              {currentJob?.status === 'failed' && 'Compilation failed'}
            </DialogDescription>
          </DialogHeader>

          <div className="py-4">
            {currentJob?.status === 'queued' || currentJob?.status === 'running' ? (
              <div className="flex items-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Processing...</span>
              </div>
            ) : currentJob?.status === 'success' ? (
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-green-600">
                  <CheckCircle2 className="w-5 h-5" />
                  <span>Compilation successful!</span>
                </div>
                {currentJob.hexUrl && (
                  <Button onClick={handleDownloadHex} className="w-full">
                    <Download className="w-4 h-4 mr-2" />
                    Download HEX
                  </Button>
                )}
              </div>
            ) : currentJob?.status === 'failed' ? (
              <div className="flex items-center gap-2 text-destructive">
                <AlertCircle className="w-5 h-5" />
                <span>{currentJob.error || 'Compilation failed'}</span>
              </div>
            ) : null}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

