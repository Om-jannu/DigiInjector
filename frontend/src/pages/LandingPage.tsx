import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Code2, Blocks, Zap, ArrowRight, Sparkles, Terminal, Download, Play, Shield } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useProjectStore } from '@/stores/projectStore';

export function LandingPage() {
  const navigate = useNavigate();
  const { createProject } = useProjectStore();
  const [projectName, setProjectName] = useState('');
  const [showNewProjectDialog, setShowNewProjectDialog] = useState(false);

  const handleCreateProject = () => {
    const name = projectName.trim() || `Project ${Date.now()}`;
    createProject(name);
    setProjectName('');
    setShowNewProjectDialog(false);
    navigate('/editor');
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16">
        <div className="text-center space-y-8">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-muted border">
            <Sparkles className="w-4 h-4" />
            <span className="text-sm font-medium">Online Digispark Builder</span>
          </div>

          {/* Main Heading */}
          <div className="space-y-4">
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight">
              Build & Compile
              <br />
              Digispark Payloads
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              Create, compile, and export Digispark scripts. Upload to your device using our{' '}
              <span className="font-semibold">companion app</span>.
            </p>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Button
              size="lg"
              className="gap-2"
              onClick={() => setShowNewProjectDialog(true)}
            >
              <Zap className="w-5 h-5" />
              Start Building
              <ArrowRight className="w-5 h-5" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="gap-2"
              onClick={() => navigate('/editor/code')}
            >
              <Terminal className="w-5 h-5" />
              View Examples
            </Button>
          </div>

          {/* Workflow Info */}
          <div className="pt-12">
            <p className="text-sm text-muted-foreground mb-6">How it works</p>
            <div className="flex flex-wrap items-center justify-center gap-6 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                  <Code2 className="w-4 h-4" />
                </div>
                <span className="font-medium">1. Create Script</span>
              </div>
              <ArrowRight className="w-4 h-4 text-muted-foreground hidden sm:block" />
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                  <Download className="w-4 h-4" />
                </div>
                <span className="font-medium">2. Compile & Download</span>
              </div>
              <ArrowRight className="w-4 h-4 text-muted-foreground hidden sm:block" />
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                  <Play className="w-4 h-4" />
                </div>
                <span className="font-medium">3. Upload via Companion App</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Choose Your Workflow</h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Build Digispark payloads your way - visually or with code
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-16">
          {/* No-Code Builder Card */}
          <Card 
            className="cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() => setShowNewProjectDialog(true)}
          >
            <CardHeader>
              <div className="flex items-start justify-between mb-4">
                <div className="w-14 h-14 rounded-xl bg-muted flex items-center justify-center">
                  <Blocks className="w-7 h-7" />
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-muted">
                  Beginner Friendly
                </span>
              </div>
              <CardTitle className="text-2xl mb-2">No-Code Builder</CardTitle>
              <CardDescription className="text-base">
                Create payloads using drag-and-drop blocks. Perfect for beginners and quick prototyping.
                No coding knowledge required.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 mb-6 text-sm text-muted-foreground">
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-foreground/20" />
                  Visual block-based interface
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-foreground/20" />
                  Pre-built action blocks
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-foreground/20" />
                  Real-time code preview
                </li>
              </ul>
              <Button className="w-full" onClick={() => {
                setShowNewProjectDialog(true);
              }}>
                Start Building
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </CardContent>
          </Card>

          {/* Code Editor Card */}
          <Card 
            className="cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() => setShowNewProjectDialog(true)}
          >
            <CardHeader>
              <div className="flex items-start justify-between mb-4">
                <div className="w-14 h-14 rounded-xl bg-muted flex items-center justify-center">
                  <Code2 className="w-7 h-7" />
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-muted">
                  For Developers
                </span>
              </div>
              <CardTitle className="text-2xl mb-2">Code Editor</CardTitle>
              <CardDescription className="text-base">
                Write Arduino/C++ code directly with full IDE features. Full control and flexibility
                for advanced users.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 mb-6 text-sm text-muted-foreground">
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-foreground/20" />
                  Monaco Editor with syntax highlighting
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-foreground/20" />
                  Code templates library
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-foreground/20" />
                  Auto-completion & IntelliSense
                </li>
              </ul>
              <Button className="w-full" onClick={() => {
                setShowNewProjectDialog(true);
              }}>
                Start Coding
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Info Box */}
        <Card className="bg-muted">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center border">
                <Shield className="w-5 h-5" />
              </div>
              <div>
                <CardTitle className="text-lg">About This Platform</CardTitle>
                <CardDescription>
                  This web application is designed for creating and compiling Digispark scripts only.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground leading-relaxed">
              After compiling your script, download the <code className="px-1.5 py-0.5 rounded bg-background text-xs font-mono">.hex</code> file
              and use our <strong className="text-foreground">companion desktop application</strong> to detect your Digispark device
              and upload the firmware. The companion app handles all device detection and flashing operations.
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Create Project Dialog */}
      <Dialog open={showNewProjectDialog} onOpenChange={setShowNewProjectDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Project</DialogTitle>
            <DialogDescription>
              Choose a name for your project
            </DialogDescription>
          </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="project-name">Project Name</Label>
                <Input
                  id="project-name"
                  placeholder="My Digispark Project"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && projectName.trim()) {
                      handleCreateProject();
                    }
                  }}
                  autoFocus
                />
              </div>
              <Button
                className="w-full"
                onClick={handleCreateProject}
              >
                Create Project
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
              <p className="text-xs text-muted-foreground text-center">
                Projects support both No-Code and Code views. You can switch between them anytime.
              </p>
            </div>
        </DialogContent>
      </Dialog>

      {/* Footer */}
      <footer className="border-t bg-muted/30 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Code2 className="w-6 h-6 text-primary" />
                <span className="text-lg font-bold">Digispark IDE</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Build, compile, and flash Digispark payloads with ease. Free and open-source.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Quick Links</h3>
              <ul className="space-y-2 text-sm">
                <li>
                  <a href="/" className="text-muted-foreground hover:text-foreground transition-colors">
                    Home
                  </a>
                </li>
                <li>
                  <a href="/editor" className="text-muted-foreground hover:text-foreground transition-colors">
                    Editor
                  </a>
                </li>
                <li>
                  <a href="/examples" className="text-muted-foreground hover:text-foreground transition-colors">
                    Examples
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Resources</h3>
              <ul className="space-y-2 text-sm">
                <li>
                  <a
                    href="https://github.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-muted-foreground hover:text-foreground transition-colors"
                  >
                    GitHub
                  </a>
                </li>
                <li>
                  <a
                    href="https://digistump.com/wiki/digispark"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Digispark Docs
                  </a>
                </li>
              </ul>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t text-center text-sm text-muted-foreground">
            <p>© {new Date().getFullYear()} Digispark IDE. Free to use, no login required.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
