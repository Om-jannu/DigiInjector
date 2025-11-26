import { CODE_TEMPLATES } from '@/lib/codeTemplates';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { useProjectStore } from '@/stores/projectStore';
import { Search, Code2, Keyboard, Zap, Settings, Wrench } from 'lucide-react';
import { Input } from './ui/input';
import { useState, useMemo } from 'react';
import type { CodeTemplate } from '@/lib/codeTemplates';

const categoryIcons = {
  basic: Code2,
  keyboard: Keyboard,
  payload: Zap,
  automation: Settings,
  utility: Wrench,
};

const categoryColors = {
  basic: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
  keyboard: 'bg-purple-500/10 text-purple-600 dark:text-purple-400',
  payload: 'bg-red-500/10 text-red-600 dark:text-red-400',
  automation: 'bg-green-500/10 text-green-600 dark:text-green-400',
  utility: 'bg-orange-500/10 text-orange-600 dark:text-orange-400',
};

export function CodeTemplates() {
  const { setCode } = useProjectStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const filteredTemplates = useMemo(() => {
    return CODE_TEMPLATES.filter((template) => {
      const matchesSearch =
        template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        template.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        template.tags?.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesCategory =
        selectedCategory === 'all' || template.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [searchQuery, selectedCategory]);

  const handleLoadTemplate = (template: CodeTemplate) => {
    setCode(template.code);
  };

  const categories = ['all', 'basic', 'keyboard', 'payload', 'automation', 'utility'] as const;

  return (
    <div className="h-full flex flex-col">
      <div className="p-4 border-b space-y-4">
        <div className="flex items-center gap-2">
          <Code2 className="w-5 h-5" />
          <h2 className="font-semibold text-lg">Code Templates</h2>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search templates..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => {
            const Icon = category === 'all' ? Code2 : categoryIcons[category as keyof typeof categoryIcons];
            return (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors flex items-center gap-1.5 ${
                  selectedCategory === category
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted hover:bg-muted/80 text-muted-foreground'
                }`}
              >
                {Icon && <Icon className="w-3 h-3" />}
                {category.charAt(0).toUpperCase() + category.slice(1)}
              </button>
            );
          })}
        </div>
      </div>

      {/* Templates List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {filteredTemplates.length === 0 ? (
          <div className="text-center text-muted-foreground py-8">
            <p>No templates found</p>
            <p className="text-sm mt-1">Try a different search or category</p>
          </div>
        ) : (
          filteredTemplates.map((template) => {
            const CategoryIcon = categoryIcons[template.category];
            return (
              <Card
                key={template.id}
                className="cursor-pointer hover:bg-accent transition-colors"
                onClick={() => handleLoadTemplate(template)}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-sm font-semibold">
                        {template.name}
                      </CardTitle>
                      <CardDescription className="text-xs mt-1">
                        {template.description}
                      </CardDescription>
                    </div>
                    {CategoryIcon && (
                      <CategoryIcon
                        className={`w-4 h-4 ${categoryColors[template.category].split(' ')[1]}`}
                      />
                    )}
                  </div>
                </CardHeader>
                {template.tags && template.tags.length > 0 && (
                  <CardContent className="pt-0">
                    <div className="flex flex-wrap gap-1">
                      {template.tags.map((tag) => (
                        <span
                          key={tag}
                          className="px-2 py-0.5 text-xs rounded bg-muted text-muted-foreground"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </CardContent>
                )}
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}

