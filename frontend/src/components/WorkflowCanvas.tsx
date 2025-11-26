import { useState, useCallback, useMemo, useEffect } from 'react';
import {
  ReactFlow,
  ReactFlowProvider,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  addEdge,
  MarkerType,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import type {
  Node,
  Edge,
  Connection,
  NodeTypes,
} from '@xyflow/react';
import { useProjectStore } from '@/stores/projectStore';
import { Button } from './ui/button';
import { Trash2, Settings, X } from 'lucide-react';
import { useDroppable } from '@dnd-kit/core';
import { BlockConfigDialog } from './BlockConfigDialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from './ui/alert-dialog';
import { Card } from './ui/card';
import type { Block } from '@/types';

// Custom Node Component
function BlockNode({ data }: { data: { block: Block; onConfigure: (block: Block) => void; onDelete: (blockId: string) => void } }) {
  const { block, onConfigure, onDelete } = data;

  const getBlockIcon = () => {
    switch (block.type) {
      case 'text':
        return '📝';
      case 'delay':
        return '⏱️';
      case 'key':
      case 'keyCombo':
        return '⌨️';
      case 'openApp':
        return '🚀';
      case 'openBrowser':
        return '🌐';
      case 'loop':
        return '🔁';
      case 'copyPaste':
        return '📋';
      case 'customScript':
        return '💻';
      default:
        return '⚡';
    }
  };

  const getBlockColor = () => {
    switch (block.type) {
      case 'text':
        return 'border-blue-500 bg-blue-500/10';
      case 'delay':
        return 'border-yellow-500 bg-yellow-500/10';
      case 'key':
      case 'keyCombo':
        return 'border-purple-500 bg-purple-500/10';
      case 'openApp':
      case 'openBrowser':
        return 'border-green-500 bg-green-500/10';
      case 'loop':
        return 'border-orange-500 bg-orange-500/10';
      default:
        return 'border-primary bg-primary/10';
    }
  };

  return (
    <Card className={`w-56 p-4 border-2 ${getBlockColor()} relative group`}>
      <div className="flex flex-col gap-2">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <div className="text-2xl flex-shrink-0">{getBlockIcon()}</div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-sm truncate">{block.label}</h3>
              <p className="text-xs text-muted-foreground truncate">
                {block.type}
                {block.type === 'text' && block.config.text && `: "${block.config.text.substring(0, 15)}${block.config.text.length > 15 ? '...' : ''}"`}
                {block.type === 'delay' && block.config.duration && `: ${block.config.duration}ms`}
              </p>
            </div>
          </div>
          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              onClick={() => onConfigure(block)}
            >
              <Settings className="w-3 h-3" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              onClick={() => onDelete(block.id)}
            >
              <Trash2 className="w-3 h-3" />
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}

const nodeTypes: NodeTypes = {
  block: BlockNode,
};

export function WorkflowCanvas() {
  const { currentProject, removeBlock, updateBlock, setBlocks } = useProjectStore();
  const [configuringBlock, setConfiguringBlock] = useState<Block | null>(null);
  const [showClearDialog, setShowClearDialog] = useState(false);
  const { setNodeRef, isOver } = useDroppable({
    id: 'workflow-canvas',
  });

  if (!currentProject) {
    return null;
  }

  const blocks = currentProject.blocks || [];

  // Convert blocks to React Flow nodes
  const initialNodes: Node[] = useMemo(() => {
    return blocks.map((block, index) => ({
      id: block.id,
      type: 'block',
      position: { x: index * 280, y: 100 },
      data: {
        block,
        onConfigure: setConfiguringBlock,
        onDelete: removeBlock,
      },
    }));
  }, [blocks, removeBlock]);

  // Convert blocks to React Flow edges
  const initialEdges: Edge[] = useMemo(() => {
    return blocks.slice(1).map((block, index) => ({
      id: `edge-${blocks[index].id}-${block.id}`,
      source: blocks[index].id,
      target: block.id,
      type: 'smoothstep',
      animated: false,
      markerEnd: {
        type: MarkerType.ArrowClosed,
      },
    }));
  }, [blocks]);

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  // Update nodes when blocks change
  useEffect(() => {
    const newNodes = blocks.map((block, index) => {
      const existingNode = nodes.find((n) => n.id === block.id);
      return {
        id: block.id,
        type: 'block' as const,
        position: existingNode?.position || { x: index * 280, y: 100 },
        data: {
          block,
          onConfigure: setConfiguringBlock,
          onDelete: removeBlock,
        },
      };
    });
    setNodes(newNodes);
  }, [blocks, setNodes, removeBlock]);

  // Update edges when blocks change
  useEffect(() => {
    const newEdges = blocks.slice(1).map((block, index) => ({
      id: `edge-${blocks[index].id}-${block.id}`,
      source: blocks[index].id,
      target: block.id,
      type: 'smoothstep' as const,
      animated: false,
      markerEnd: {
        type: MarkerType.ArrowClosed,
      },
    }));
    setEdges(newEdges);
  }, [blocks, setEdges]);

  // Handle node position changes
  const onNodeDragStop = useCallback((_event: React.MouseEvent, node: Node) => {
    // Update block order based on x position
    const sortedNodes = [...nodes]
      .map((n) => (n.id === node.id ? node : n))
      .sort((a, b) => a.position.x - b.position.x);
    
    const newBlocks = sortedNodes
      .map((n) => blocks.find((b) => b.id === n.id))
      .filter((b): b is Block => b !== undefined);
    
    if (newBlocks.length === blocks.length) {
      setBlocks(newBlocks);
    }
  }, [nodes, blocks, setBlocks]);

  const handleConfigSave = (config: Record<string, any>) => {
    if (configuringBlock) {
      updateBlock(configuringBlock.id, { config });
    }
  };

  const handleClearAll = () => {
    setBlocks([]);
    setShowClearDialog(false);
  };

  const onConnect = useCallback(
    (params: Connection) => {
      setEdges((eds) => addEdge(params, eds));
    },
    [setEdges]
  );

  return (
    <div className="h-full flex flex-col">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="font-semibold">Workflow</h2>
          <p className="text-sm text-muted-foreground">
            Drag blocks from the library to build your workflow
          </p>
        </div>
        {blocks.length > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowClearDialog(true)}
            className="gap-2 text-destructive hover:text-destructive"
          >
            <X className="w-4 h-4" />
            Clear All
          </Button>
        )}
      </div>

      <div
        ref={setNodeRef}
        className={`flex-1 relative rounded-lg border-2 border-dashed ${
          isOver ? 'bg-primary/5 border-primary' : 'bg-muted/20'
        } transition-colors ${
          blocks.length === 0 ? 'border-muted-foreground/30' : 'border-transparent'
        }`}
      >
        {blocks.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <p className="text-muted-foreground mb-2">No blocks in workflow</p>
              <p className="text-sm text-muted-foreground">
                Drag blocks from the library to get started
              </p>
            </div>
          </div>
        ) : (
          <ReactFlowProvider>
            <ReactFlow
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onConnect={onConnect}
              onNodeDragStop={onNodeDragStop}
              nodeTypes={nodeTypes}
              fitView
              minZoom={0.5}
              maxZoom={2}
              defaultViewport={{ x: 0, y: 0, zoom: 1 }}
              colorMode="system"
            >
              <Background />
              <Controls />
              <MiniMap />
            </ReactFlow>
          </ReactFlowProvider>
        )}
      </div>

      <BlockConfigDialog
        block={configuringBlock}
        open={!!configuringBlock}
        onOpenChange={(open) => !open && setConfiguringBlock(null)}
        onSave={handleConfigSave}
      />

      <AlertDialog open={showClearDialog} onOpenChange={setShowClearDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Clear All Blocks?</AlertDialogTitle>
            <AlertDialogDescription>
              This will remove all blocks from your workflow. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleClearAll} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Clear All
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
