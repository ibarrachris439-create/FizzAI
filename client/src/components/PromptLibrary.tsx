import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { promptTemplates, promptCategories, type PromptTemplate, type PromptCategory } from "@shared/promptTemplates";
import { Search, Sparkles } from "lucide-react";

interface PromptLibraryProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUsePrompt: (prompt: string) => void;
}

export function PromptLibrary({
  open,
  onOpenChange,
  onUsePrompt,
}: PromptLibraryProps) {
  const [selectedCategory, setSelectedCategory] = useState<PromptCategory>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTemplate, setSelectedTemplate] = useState<PromptTemplate | null>(null);
  const [variableValues, setVariableValues] = useState<Record<string, string>>({});

  const filteredTemplates = promptTemplates.filter((template) => {
    const categoryMatch = selectedCategory === "All" || template.category === selectedCategory;
    const searchMatch = searchQuery === "" || 
      template.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      template.description.toLowerCase().includes(searchQuery.toLowerCase());
    return categoryMatch && searchMatch;
  });

  const handleSelectTemplate = (template: PromptTemplate) => {
    setSelectedTemplate(template);
    // Initialize variable values
    const initialValues: Record<string, string> = {};
    template.variables?.forEach((variable) => {
      initialValues[variable] = "";
    });
    setVariableValues(initialValues);
  };

  const handleUseTemplate = () => {
    if (!selectedTemplate) return;

    let finalPrompt = selectedTemplate.prompt;

    // Replace variables with user input
    if (selectedTemplate.variables) {
      selectedTemplate.variables.forEach((variable) => {
        const value = variableValues[variable] || `[${variable}]`;
        finalPrompt = finalPrompt.replace(new RegExp(`{{${variable}}}`, 'g'), value);
      });
    }

    onUsePrompt(finalPrompt);
    onOpenChange(false);
    setSelectedTemplate(null);
    setVariableValues({});
  };

  const handleBack = () => {
    setSelectedTemplate(null);
    setVariableValues({});
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[85vh]" data-testid="dialog-prompt-library">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5" />
            Prompt Library
          </DialogTitle>
          <DialogDescription>
            {selectedTemplate 
              ? `Customize your ${selectedTemplate.title.toLowerCase()} prompt`
              : "Choose from pre-built prompt templates to get started quickly"
            }
          </DialogDescription>
        </DialogHeader>

        {selectedTemplate ? (
          // Template customization view
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={handleBack}>
                ← Back
              </Button>
              <div>
                <h3 className="font-medium">{selectedTemplate.icon} {selectedTemplate.title}</h3>
                <p className="text-sm text-muted-foreground">{selectedTemplate.description}</p>
              </div>
            </div>

            <ScrollArea className="max-h-[50vh]">
              <div className="space-y-4 pr-4">
                {selectedTemplate.variables && selectedTemplate.variables.length > 0 ? (
                  <>
                    <div>
                      <h4 className="text-sm font-medium mb-3">Fill in the details:</h4>
                      {selectedTemplate.variables.map((variable) => (
                        <div key={variable} className="mb-3">
                          <label className="text-sm font-medium capitalize mb-1 block">
                            {variable.replace(/-/g, ' ')}
                          </label>
                          {variable === "code" || variable.includes("description") ? (
                            <Textarea
                              placeholder={`Enter ${variable}`}
                              value={variableValues[variable] || ""}
                              onChange={(e) =>
                                setVariableValues({
                                  ...variableValues,
                                  [variable]: e.target.value,
                                })
                              }
                              className="min-h-[100px]"
                              data-testid={`input-variable-${variable}`}
                            />
                          ) : (
                            <Input
                              placeholder={`Enter ${variable}`}
                              value={variableValues[variable] || ""}
                              onChange={(e) =>
                                setVariableValues({
                                  ...variableValues,
                                  [variable]: e.target.value,
                                })
                              }
                              data-testid={`input-variable-${variable}`}
                            />
                          )}
                        </div>
                      ))}
                    </div>

                    <div>
                      <h4 className="text-sm font-medium mb-2">Preview:</h4>
                      <div className="p-3 rounded-md bg-muted text-sm whitespace-pre-wrap">
                        {selectedTemplate.prompt.replace(/{{(.*?)}}/g, (match, variable) => {
                          return variableValues[variable] || `[${variable}]`;
                        })}
                      </div>
                    </div>
                  </>
                ) : (
                  <div>
                    <h4 className="text-sm font-medium mb-2">Prompt:</h4>
                    <div className="p-3 rounded-md bg-muted text-sm whitespace-pre-wrap">
                      {selectedTemplate.prompt}
                    </div>
                  </div>
                )}
              </div>
            </ScrollArea>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={handleBack}>
                Cancel
              </Button>
              <Button onClick={handleUseTemplate} data-testid="button-use-template">
                Use This Prompt
              </Button>
            </div>
          </div>
        ) : (
          // Template selection view
          <div className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search templates..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
                data-testid="input-search-templates"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {promptCategories.map((category) => (
                <Badge
                  key={category}
                  variant={selectedCategory === category ? "default" : "outline"}
                  className="cursor-pointer"
                  onClick={() => setSelectedCategory(category)}
                  data-testid={`badge-category-${category.toLowerCase()}`}
                >
                  {category}
                </Badge>
              ))}
            </div>

            <ScrollArea className="h-[400px]">
              {filteredTemplates.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Sparkles className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  No templates found for "{searchQuery}"
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pr-2">
                  {filteredTemplates.map((template) => (
                    <button
                      key={template.id}
                      onClick={() => handleSelectTemplate(template)}
                      className="text-left p-4 rounded-md border border-border hover-elevate active-elevate-2 transition-all"
                      data-testid={`template-${template.id}`}
                    >
                      <div className="flex items-start gap-3">
                        <span className="text-2xl flex-shrink-0">{template.icon}</span>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-medium mb-1 truncate">{template.title}</h3>
                          <p className="text-sm text-muted-foreground line-clamp-2">
                            {template.description}
                          </p>
                          <Badge variant="secondary" className="mt-2 text-xs">
                            {template.category}
                          </Badge>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </ScrollArea>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
