import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Check,
  Layers,
  Plus,
  Sparkles,
  Trash2,
  Type,
  X,
  Table,
  Database,
  FileSpreadsheet,
  Clock,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type Field = {
  id: string;
  value: string;
};

type ScraperTemplate = {
  id: string;
  name: string;
  isSelected: boolean;
  manualMode: boolean;
  fields: Field[];
  outputType: string;
  saveDestination: string | null;
};

interface TemplateManagerProps {
  templates: ScraperTemplate[];
  expandedTemplateId: string;
  editingTemplateId: string | null;
  editableRef: React.RefObject<HTMLDivElement | null>;
  onAddTemplate: () => void;
  onDeleteTemplate: (id: string, e: React.MouseEvent) => void;
  onTemplateClick: (id: string) => void;
  onNameClick: (id: string, e: React.MouseEvent) => void;
  onNameChange: (id: string, e: React.FocusEvent<HTMLDivElement>) => void;
  onEnterManually: (id: string, e: React.MouseEvent) => void;
  onAddField: (templateId: string, e: React.MouseEvent) => void;
  onDeleteField: (
    templateId: string,
    fieldId: string,
    e: React.MouseEvent
  ) => void;
  onFieldChange: (templateId: string, fieldId: string, value: string) => void;
  onOutputTypeChange: (templateId: string, value: string) => void;
  hasNamedFields: (template: ScraperTemplate) => boolean;
}

export function TemplateManager({
  templates,
  expandedTemplateId,
  editingTemplateId,
  editableRef,
  onAddTemplate,
  onDeleteTemplate,
  onTemplateClick,
  onNameClick,
  onNameChange,
  onEnterManually,
  onAddField,
  onDeleteField,
  onFieldChange,
  onOutputTypeChange,
  hasNamedFields,
}: TemplateManagerProps) {
  return (
    <div className="mb-3">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5">
          <div className="flex items-center justify-center w-5 h-5 rounded-full bg-gray-700 text-white text-xs">
            2
          </div>
          <h2 className="text-sm font-semibold">Select a Scraper Template</h2>
        </div>
        <Button
          variant="ghost"
          className="text-purple-400 hover:text-purple-300 hover:bg-gray-800 gap-1 h-6 text-xs px-1.5"
          onClick={onAddTemplate}
        >
          <Plus className="w-3 h-3" />
          New Scraper Template
        </Button>
      </div>

      <div className="space-y-2">
        {[...templates].reverse().map((template) => (
          <Card
            key={template.id}
            className={cn(
              "bg-gray-800 border-gray-700 hover:bg-gray-750 transition-colors duration-200 p-0 justify-center gap-0",
              expandedTemplateId === template.id && "ring-1 ring-purple-500"
            )}
          >
            <CardHeader
              className="flex items-center justify-between p-2 cursor-pointer"
              onClick={() => onTemplateClick(template.id)}
            >
              <div className="flex items-center gap-1.5">
                <div className="relative flex items-center justify-center">
                  <div
                    className={cn(
                      "h-4 w-4 rounded-full border border-gray-500 flex items-center justify-center",
                      expandedTemplateId === template.id
                        ? "bg-purple-500 border-purple-500"
                        : "bg-transparent"
                    )}
                  >
                    {expandedTemplateId === template.id && (
                      <Check className="h-2.5 w-2.5 text-white" />
                    )}
                  </div>
                </div>
                {editingTemplateId === template.id ? (
                  <div
                    ref={editableRef}
                    contentEditable
                    suppressContentEditableWarning
                    className="outline-none border-b border-purple-500 text-xs focus:border-purple-400"
                    onBlur={(e) => onNameChange(template.id, e)}
                    onClick={(e) => e.stopPropagation()}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        e.currentTarget.blur();
                      }
                    }}
                  >
                    {template.name}
                  </div>
                ) : (
                  <Label
                    className="cursor-pointer text-xs"
                    onClick={(e) => {
                      e.stopPropagation();
                      onNameClick(template.id, e);
                    }}
                  >
                    {template.name}
                  </Label>
                )}
              </div>
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 rounded-full hover:bg-gray-700"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Clock className="w-3 h-3" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 rounded-full hover:bg-gray-700"
                  onClick={(e) => onDeleteTemplate(template.id, e)}
                >
                  <Trash2 className="w-3 h-3" />
                </Button>
              </div>
            </CardHeader>

            <CardContent
              className={cn(
                "overflow-hidden transition-all duration-300 ease-in-out",
                expandedTemplateId === template.id
                  ? "max-h-[800px] opacity-100 p-2"
                  : "max-h-0 opacity-0 p-0"
              )}
            >
              <div className="space-y-2">
                <div>
                  <p className="text-gray-400 mb-1 text-xs">Get started with</p>
                  <Button
                    className="bg-gray-900 hover:bg-gray-800 text-purple-400 border border-purple-500 rounded-md gap-1 justify-start h-7 text-xs"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Sparkles className="w-3 h-3" />
                    AI Suggest Fields
                  </Button>
                </div>

                {!template.manualMode && (
                  <>
                    <div className="flex items-center gap-1.5">
                      <Separator className="flex-1 bg-gray-700" />
                      <span className="text-[10px] text-gray-500">OR</span>
                      <Separator className="flex-1 bg-gray-700" />
                    </div>

                    <Button
                      variant="outline"
                      className="bg-transparent border-gray-700 hover:bg-gray-700 text-white gap-1 h-7 text-xs"
                      onClick={(e) => onEnterManually(template.id, e)}
                    >
                      <Layers className="w-3 h-3" />
                      Enter Manually
                    </Button>
                  </>
                )}

                {template.manualMode && (
                  <div className="space-y-2 mt-3 pt-3 border-t border-gray-700">
                    {template.fields.map((field) => (
                      <div key={field.id} className="flex items-center gap-1.5">
                        <div className="w-6 h-6 bg-gray-700 rounded-md flex items-center justify-center">
                          <Type className="w-3 h-3 text-gray-300" />
                        </div>
                        <Input
                          value={field.value}
                          onChange={(e) =>
                            onFieldChange(template.id, field.id, e.target.value)
                          }
                          className="flex-1 h-6 bg-gray-900 border-gray-700 text-xs text-gray-300 focus-visible:ring-purple-500 focus-visible:ring-offset-0"
                          placeholder="Field name"
                          onClick={(e) => e.stopPropagation()}
                        />
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 rounded-full hover:bg-gray-700"
                          onClick={(e) =>
                            onDeleteField(template.id, field.id, e)
                          }
                        >
                          <X className="w-3 h-3" />
                        </Button>
                      </div>
                    ))}
                    <Button
                      variant="ghost"
                      className="text-purple-400 hover:text-purple-300 hover:bg-gray-700 gap-1 h-6 text-xs"
                      onClick={(e) => onAddField(template.id, e)}
                    >
                      <Plus className="w-3 h-3" />
                      Add a field
                    </Button>

                    {hasNamedFields(template) && (
                      <div className="mt-3 pt-2 border-t border-gray-700">
                        <div className="space-y-2">
                          <Select
                            value={template.outputType}
                            onValueChange={(value) =>
                              onOutputTypeChange(template.id, value)
                            }
                          >
                            <SelectTrigger
                              className="w-full h-7 bg-gray-900 border-gray-700 focus:ring-purple-500 focus:ring-offset-0 text-xs"
                              onClick={(e) => {
                                e.stopPropagation();
                              }}
                            >
                              <SelectValue placeholder="Select output type">
                                {template.outputType === "table" ? (
                                  <div className="flex items-center gap-1.5 text-purple-400">
                                    <Table className="w-3 h-3" />
                                    <span>Output as a table</span>
                                  </div>
                                ) : (
                                  <div className="flex items-center gap-1.5">
                                    <Database className="w-3 h-3" />
                                    <span>Save to...</span>
                                  </div>
                                )}
                              </SelectValue>
                            </SelectTrigger>
                            <SelectContent className="bg-gray-900 border-gray-700 text-xs">
                              <SelectItem
                                value="table"
                                className="focus:bg-gray-800 focus:text-white"
                              >
                                <div className="flex items-center gap-1.5 text-purple-400">
                                  <Table className="w-3 h-3" />
                                  <span>Output as a table</span>
                                </div>
                              </SelectItem>
                              <SelectItem
                                value="save"
                                className="focus:bg-gray-800 focus:text-white"
                              >
                                <div className="flex items-center gap-1.5 text-white">
                                  <Database className="w-3 h-3" />
                                  <span>Save to...</span>
                                </div>
                              </SelectItem>
                            </SelectContent>
                          </Select>

                          {template.outputType === "save" &&
                            template.saveDestination && (
                              <div
                                className="flex items-center gap-1.5 p-2 bg-gray-900 rounded-md border border-gray-700 text-xs"
                                onClick={(e) => {
                                  e.stopPropagation();
                                }}
                              >
                                {template.saveDestination ===
                                "google-sheets" ? (
                                  <>
                                    <svg
                                      width="14"
                                      height="14"
                                      viewBox="0 0 24 24"
                                      fill="none"
                                      xmlns="http://www.w3.org/2000/svg"
                                    >
                                      <path
                                        d="M19.5 3H4.5C3.67157 3 3 3.67157 3 4.5V19.5C3 20.3284 3.67157 21 4.5 21H19.5C20.3284 21 21 20.3284 21 19.5V4.5C21 3.67157 20.3284 3 19.5 3Z"
                                        fill="#0F9D58"
                                      />
                                      <path d="M7 7H17V17H7V7Z" fill="white" />
                                      <path
                                        d="M10 10H14V14H10V10Z"
                                        fill="#0F9D58"
                                      />
                                    </svg>
                                    <span>Google Sheets</span>
                                  </>
                                ) : (
                                  <>
                                    <FileSpreadsheet className="w-3 h-3" />
                                    <span>CSV File</span>
                                  </>
                                )}
                              </div>
                            )}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
