import { useProjectStore } from '@/stores/projectStore';
import { codeGenerator } from '@/services/codeGenerator';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Clock, List } from 'lucide-react';

export function PreviewPane() {
  const { currentProject } = useProjectStore();

  if (!currentProject) {
    return (
      <div className="p-4 text-center text-muted-foreground">
        No project loaded
      </div>
    );
  }

  let generatedCode = currentProject.code || '';
  let estimatedTime = 0;
  let actionCount = 0;

  if (currentProject.blocks && currentProject.blocks.length > 0) {
    estimatedTime = codeGenerator.estimateExecutionTime(currentProject.blocks);
    actionCount = currentProject.blocks.length;
  }

  return (
    <div className="h-full flex flex-col">
      <Tabs defaultValue="code" className="flex-1 flex flex-col">
        <div className="p-4 border-b">
          <TabsList>
            <TabsTrigger value="code">Code Preview</TabsTrigger>
            <TabsTrigger value="info">Info</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="code" className="flex-1 overflow-hidden m-0 p-4">
          <div className="h-full border rounded-lg overflow-hidden">
            <pre className="h-full overflow-auto p-4 text-xs bg-muted font-mono">
              <code>{generatedCode || '// No code generated yet'}</code>
            </pre>
          </div>
        </TabsContent>

        <TabsContent value="info" className="flex-1 overflow-y-auto m-0 p-4 space-y-4">
          {currentProject.blocks && currentProject.blocks.length > 0 && (
            <>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    Execution Time
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold">
                    {(estimatedTime / 1000).toFixed(2)}s
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <List className="w-4 h-4" />
                    Actions
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold">{actionCount}</p>
                </CardContent>
              </Card>
            </>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Project Info</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div>
                <span className="text-muted-foreground">Blocks:</span>{' '}
                <span className="font-medium">
                  {currentProject.blocks.length}
                </span>
              </div>
              <div>
                <span className="text-muted-foreground">Code Lines:</span>{' '}
                <span className="font-medium">
                  {currentProject.code.split('\n').length}
                </span>
              </div>
              <div>
                <span className="text-muted-foreground">Created:</span>{' '}
                <span className="font-medium">
                  {new Date(currentProject.createdAt).toLocaleDateString()}
                </span>
              </div>
              <div>
                <span className="text-muted-foreground">Updated:</span>{' '}
                <span className="font-medium">
                  {new Date(currentProject.updatedAt).toLocaleDateString()}
                </span>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

