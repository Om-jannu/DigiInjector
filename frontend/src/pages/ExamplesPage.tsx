import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Code2, Download, Play, Rocket } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CODE_TEMPLATES } from '@/lib/codeTemplates';
import { useProjectStore } from '@/stores/projectStore';

export function ExamplesPage() {
  const navigate = useNavigate();
  const { createProject, setCode } = useProjectStore();
  const [openingApp, setOpeningApp] = useState(false);

  const handleOpenCompanionApp = async () => {
    setOpeningApp(true);
    try {
      // Try to open companion app via custom protocol or localhost
      const response = await fetch('http://localhost:8765/open', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      }).catch(() => null);

      if (!response || !response.ok) {
        // Fallback: try custom protocol
        window.location.href = 'digispark-companion://open';
        
        // Show message if protocol fails
        setTimeout(() => {
          alert('Please make sure the Digispark Companion App is installed and running.');
        }, 1000);
      }
    } catch (error) {
      console.error('Failed to open companion app:', error);
      alert('Please make sure the Digispark Companion App is installed and running.');
    } finally {
      setOpeningApp(false);
    }
  };

  const handleLoadExample = (template: typeof CODE_TEMPLATES[0]) => {
    const projectName = `Example: ${template.name}`;
    createProject(projectName);
    setCode(template.code);
    navigate('/editor');
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-4xl font-bold mb-2">Code Examples</h1>
              <p className="text-muted-foreground text-lg">
                Browse ready-to-use Digispark payload examples
              </p>
            </div>
            <Button
              size="lg"
              onClick={handleOpenCompanionApp}
              disabled={openingApp}
              className="gap-2"
            >
              <Rocket className="w-5 h-5" />
              {openingApp ? 'Opening...' : 'Open Companion App'}
            </Button>
          </div>
        </div>

        {/* Examples Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {CODE_TEMPLATES.filter(t => t.id !== 'blank').map((template) => (
            <Card key={template.id} className="flex flex-col">
              <CardHeader>
                <div className="flex items-start justify-between mb-2">
                  <CardTitle className="text-lg">{template.name}</CardTitle>
                  <Code2 className="w-5 h-5 text-muted-foreground" />
                </div>
                <CardDescription>{template.description}</CardDescription>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col justify-between">
                <div className="mb-4">
                  {template.tags && template.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-3">
                      {template.tags.map((tag) => (
                        <span
                          key={tag}
                          className="px-2 py-0.5 text-xs rounded bg-muted text-muted-foreground"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="text-xs text-muted-foreground">
                    Category: <span className="font-medium capitalize">{template.category}</span>
                  </div>
                </div>
                <Button
                  className="w-full"
                  variant="outline"
                  onClick={() => handleLoadExample(template)}
                >
                  <Download className="w-4 h-4 mr-2" />
                  Load Example
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Info Card */}
        <Card className="mt-8 bg-muted">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Play className="w-5 h-5" />
              How to Use Examples
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="list-decimal list-inside space-y-2 text-sm text-muted-foreground">
              <li>Click "Load Example" to open the example in the code editor</li>
              <li>Customize the code as needed</li>
              <li>Click "Compile" to generate the .hex file</li>
              <li>Download the compiled .hex file</li>
              <li>Open the Companion App and upload the .hex file to your Digispark device</li>
            </ol>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

