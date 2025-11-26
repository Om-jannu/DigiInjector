import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import type { Block } from '@/types';

interface BlockConfigDialogProps {
  block: Block | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (config: Record<string, any>) => void;
}

export function BlockConfigDialog({ block, open, onOpenChange, onSave }: BlockConfigDialogProps) {
  const [config, setConfig] = useState<Record<string, any>>({});

  useEffect(() => {
    if (block) {
      setConfig({ ...block.config });
    }
  }, [block]);

  if (!block) return null;

  const handleSave = () => {
    onSave(config);
    onOpenChange(false);
  };

  const renderConfigFields = () => {
    switch (block.type) {
      case 'text':
        return (
          <div className="space-y-2">
            <Label htmlFor="text">Text to Type</Label>
            <Input
              id="text"
              value={config.text || ''}
              onChange={(e) => setConfig({ ...config, text: e.target.value })}
              placeholder="Enter text..."
            />
          </div>
        );

      case 'delay':
        return (
          <div className="space-y-2">
            <Label htmlFor="duration">Delay Duration (ms)</Label>
            <Input
              id="duration"
              type="number"
              value={config.duration || 1000}
              onChange={(e) => setConfig({ ...config, duration: parseInt(e.target.value) || 0 })}
              min="0"
            />
          </div>
        );

      case 'key':
        return (
          <div className="space-y-2">
            <Label htmlFor="keyCode">Key Code</Label>
            <Input
              id="keyCode"
              type="number"
              value={config.keyCode || 0}
              onChange={(e) => setConfig({ ...config, keyCode: parseInt(e.target.value) || 0 })}
              min="0"
            />
            <p className="text-xs text-muted-foreground">
              Enter the key code (e.g., 13 for Enter, 32 for Space)
            </p>
          </div>
        );

      case 'openApp':
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="appName">Application Name</Label>
              <Input
                id="appName"
                value={config.appName || ''}
                onChange={(e) => setConfig({ ...config, appName: e.target.value })}
                placeholder="notepad, calc, etc."
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="os">Operating System</Label>
              <select
                id="os"
                value={config.os || 'windows'}
                onChange={(e) => setConfig({ ...config, os: e.target.value })}
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm"
              >
                <option value="windows">Windows</option>
                <option value="mac">Mac</option>
                <option value="linux">Linux</option>
              </select>
            </div>
          </div>
        );

      case 'openBrowser':
        return (
          <div className="space-y-2">
            <Label htmlFor="url">URL</Label>
            <Input
              id="url"
              type="url"
              value={config.url || ''}
              onChange={(e) => setConfig({ ...config, url: e.target.value })}
              placeholder="https://example.com"
            />
          </div>
        );

      case 'copyPaste':
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="operation">Operation</Label>
              <select
                id="operation"
                value={config.operation || 'paste'}
                onChange={(e) => setConfig({ ...config, operation: e.target.value })}
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm"
              >
                <option value="copy">Copy</option>
                <option value="paste">Paste</option>
              </select>
            </div>
            {config.operation === 'paste' && (
              <div className="space-y-2">
                <Label htmlFor="pasteText">Text to Paste</Label>
                <Input
                  id="pasteText"
                  value={config.text || ''}
                  onChange={(e) => setConfig({ ...config, text: e.target.value })}
                  placeholder="Text to paste..."
                />
              </div>
            )}
          </div>
        );

      case 'loop':
        return (
          <div className="space-y-2">
            <Label htmlFor="count">Loop Count</Label>
            <Input
              id="count"
              type="number"
              value={config.count || 1}
              onChange={(e) => setConfig({ ...config, count: parseInt(e.target.value) || 1 })}
              min="1"
            />
          </div>
        );

      case 'customScript':
        return (
          <div className="space-y-2">
            <Label htmlFor="code">Custom Code</Label>
            <textarea
              id="code"
              value={config.code || ''}
              onChange={(e) => setConfig({ ...config, code: e.target.value })}
              placeholder="Enter Arduino code..."
              className="flex min-h-[120px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm"
            />
          </div>
        );

      default:
        return <p className="text-sm text-muted-foreground">No configuration needed for this block.</p>;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Configure {block.label}</DialogTitle>
          <DialogDescription>
            Customize the settings for this block
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
          {renderConfigFields()}
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave}>
            Save
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

