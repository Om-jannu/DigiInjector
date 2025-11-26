import Editor from '@monaco-editor/react';
import { useProjectStore } from '@/stores/projectStore';

export function CodeEditor() {
  const { currentProject, setCode } = useProjectStore();

  if (!currentProject) {
    return null;
  }

  const handleEditorChange = (value: string | undefined) => {
    if (value !== undefined) {
      setCode(value);
    }
  };

  return (
    <div className="flex-1 h-full flex flex-col">
      <div className="flex-1">
        <Editor
          height="100%"
          defaultLanguage="cpp"
          value={currentProject.code || ''}
          onChange={handleEditorChange}
          theme="vs-dark"
          options={{
            minimap: { enabled: true },
            fontSize: 14,
            wordWrap: 'on',
            automaticLayout: true,
            scrollBeyondLastLine: false,
            formatOnPaste: true,
            formatOnType: true,
          }}
        />
      </div>
    </div>
  );
}

