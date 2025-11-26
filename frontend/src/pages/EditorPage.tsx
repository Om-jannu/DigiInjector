import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Code2, Blocks } from 'lucide-react';
import { NoCodeBuilder } from '@/components/NoCodeBuilder';
import { CodeEditor } from '@/components/CodeEditor';
import { PreviewPane } from '@/components/PreviewPane';
import { CompileButton } from '@/components/CompileButton';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useProjectStore } from '@/stores/projectStore';
import { BOILERPLATE_CODE } from '@/lib/codeTemplates';

export function EditorPage() {
  const navigate = useNavigate();
  const { currentProject, syncCodeFromBlocks, syncBlocksFromCode } = useProjectStore();
  const [viewMode, setViewMode] = useState<'nocode' | 'code'>('nocode');

  useEffect(() => {
    if (!currentProject) {
      navigate('/');
    }
  }, [currentProject, navigate]);

  if (!currentProject) {
    return null;
  }

  const handleTabChange = (value: string) => {
    const newMode = value as 'nocode' | 'code';
    
    // Sync data when switching views - only if needed
    if (newMode === 'code') {
      // When switching to code view, generate code from blocks only if code is empty or outdated
      if (!currentProject.code || currentProject.code.trim() === '' || currentProject.code === BOILERPLATE_CODE) {
        syncCodeFromBlocks();
      }
    } else {
      // When switching to no-code view, parse code to blocks only if blocks are empty
      if (!currentProject.blocks || currentProject.blocks.length === 0) {
        syncBlocksFromCode();
      }
    }
    
    setViewMode(newMode);
  };

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col">
      <div className="border-b bg-background px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-2xl font-bold">{currentProject.name}</h1>
            <Tabs value={viewMode} onValueChange={handleTabChange}>
              <TabsList>
                <TabsTrigger value="nocode" className="gap-2">
                  <Blocks className="w-4 h-4" />
                  No-Code
                </TabsTrigger>
                <TabsTrigger value="code" className="gap-2">
                  <Code2 className="w-4 h-4" />
                  Code
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
          <div className="flex gap-2">
            <CompileButton />
          </div>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {viewMode === 'nocode' ? (
          <>
            <div className="flex-1 flex flex-col">
              <NoCodeBuilder />
            </div>
            <div className="w-96 border-l">
              <PreviewPane />
            </div>
          </>
        ) : (
          <>
            <div className="flex-1 flex flex-col">
              <CodeEditor />
            </div>
            <div className="w-96 border-l">
              <PreviewPane />
            </div>
          </>
        )}
      </div>
    </div>
  );
}

