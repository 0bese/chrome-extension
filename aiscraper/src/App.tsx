import React from "react";

import "@/App.css";
import { useState, useRef, useEffect, useMemo } from "react";
import { v4 as uuidv4 } from "uuid";
import { Header } from "@/components/header";
import { DataSourceSelector } from "@/components/dataSourceSelector";
import { TemplateManager } from "@/components/templateManager";
import { ScrapingResults } from "@/components/scrapingResults";
import { Sidebar } from "@/components/sidebar";
import SaveDestinationDialog from "@/components/saveDestinationDialog";
import { Bell, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import axios from "axios";

type ScraperTemplate = {
  id: string;
  name: string;
  isSelected: boolean;
  manualMode: boolean;
  fields: Field[];
  outputType: string;
  saveDestination: string | null;
};

type Field = {
  id: string;
  value: string;
};

function App() {
  const [activeTab, setActiveTab] = useState("current");
  const [templates, setTemplates] = useState<ScraperTemplate[]>([]);
  const [editingTemplateId, setEditingTemplateId] = useState<string | null>(
    null
  );
  const [expandedTemplateId, setExpandedTemplateId] =
    useState<string>("default");
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [activeTemplateId, setActiveTemplateId] = useState<string | null>(null);
  const [destinationSelected, setDestinationSelected] = useState(false);
  const [previousDestination] = useState<string | null>(null);
  const [isScraping, setIsScraping] = useState(false);
  const [scrapingComplete, setScrapingComplete] = useState(false);
  const [tableBottomSheetOpen, setTableBottomSheetOpen] = useState(false);
  const editableRef = useRef<HTMLDivElement>(null);
  const [scrapedData, setScrapedData] = useState<{
    extractedData: Record<string, any>[];
    metadata?: {
      totalRecords: number;
      extractedAt?: string;
    };
    error?: string;
  }>({
    extractedData: [],
  });

  // Handle outside click to save editable template name
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        editableRef.current &&
        !editableRef.current.contains(event.target as Node)
      ) {
        setEditingTemplateId(null);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Simulate scraping process
  useEffect(() => {
    if (isScraping && !scrapingComplete) {
      const timer = setTimeout(() => {
        setScrapingComplete(true);
        // Always show bottom sheet for results instead of split screen
        setTableBottomSheetOpen(true);
        setIsScraping(false); // Reset scraping state since we're showing bottom sheet
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [isScraping, scrapingComplete]);

  // Focus on editable element when editing starts
  useEffect(() => {
    if (editingTemplateId && editableRef.current) {
      editableRef.current.focus();
    }
  }, [editingTemplateId]);

  const handleAddTemplate = () => {
    const newTemplate = {
      id: uuidv4(),
      name: "Scraper template",
      isSelected: false,
      manualMode: false,
      fields: [],
      outputType: "table",
      saveDestination: null,
    };
    setTemplates([...templates, newTemplate]);
    setEditingTemplateId(newTemplate.id);
    setExpandedTemplateId(newTemplate.id);
  };

  const handleDeleteTemplate = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setTemplates(templates.filter((template) => template.id !== id));

    if (expandedTemplateId === id && templates.length > 1) {
      const remainingTemplates = templates.filter((t) => t.id !== id);
      setExpandedTemplateId(remainingTemplates[0].id);
    }
  };

  const handleSelectTemplate = (id: string) => {
    setTemplates(
      templates.map((template) => ({
        ...template,
        isSelected: template.id === id,
      }))
    );
  };

  const handleNameChange = (
    id: string,
    event: React.FocusEvent<HTMLDivElement>
  ) => {
    const newName = event.currentTarget.textContent || "Scraper template";
    setTemplates(
      templates.map((template) => ({
        ...template,
        name: template.id === id ? newName : template.name,
      }))
    );
    setEditingTemplateId(null);
  };

  const handleTemplateClick = (id: string) => {
    setExpandedTemplateId(expandedTemplateId === id ? "" : id);
    handleSelectTemplate(id);
  };

  const handleNameClick = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingTemplateId(id);
  };

  const handleEnterManually = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();

    setTemplates(
      templates.map((template) => {
        if (template.id === id) {
          const fields =
            template.fields.length === 0
              ? [
                  { id: uuidv4(), value: "" },
                  { id: uuidv4(), value: "" },
                  { id: uuidv4(), value: "" },
                ]
              : template.fields;

          return {
            ...template,
            manualMode: true,
            fields,
          };
        }
        return template;
      })
    );
  };

  const handleAddField = (templateId: string, e: React.MouseEvent) => {
    e.stopPropagation();

    setTemplates(
      templates.map((template) => {
        if (template.id === templateId) {
          return {
            ...template,
            fields: [...template.fields, { id: uuidv4(), value: "" }],
          };
        }
        return template;
      })
    );
  };

  const handleDeleteField = (
    templateId: string,
    fieldId: string,
    e: React.MouseEvent
  ) => {
    e.stopPropagation();

    setTemplates(
      templates.map((template) => {
        if (template.id === templateId) {
          return {
            ...template,
            fields: template.fields.filter((field) => field.id !== fieldId),
          };
        }
        return template;
      })
    );
  };

  const handleFieldChange = (
    templateId: string,
    fieldId: string,
    value: string
  ) => {
    setTemplates(
      templates.map((template) => {
        if (template.id === templateId) {
          return {
            ...template,
            fields: template.fields.map((field) => {
              if (field.id === fieldId) {
                return { ...field, value };
              }
              return field;
            }),
          };
        }
        return template;
      })
    );
  };

  const handleOutputTypeChange = (templateId: string, value: string) => {
    setTemplates(
      templates.map((template) => {
        if (template.id === templateId) {
          if (value === "save") {
            setActiveTemplateId(templateId);
            setSaveDialogOpen(true);
            setDestinationSelected(false);
          }

          return {
            ...template,
            outputType: value,
            saveDestination:
              value === "table" ? null : template.saveDestination,
          };
        }
        return template;
      })
    );
  };

  const handleSaveDestinationChange = (destination: string) => {
    if (activeTemplateId) {
      setTemplates(
        templates.map((template) => {
          if (template.id === activeTemplateId) {
            return {
              ...template,
              saveDestination: destination,
            };
          }
          return template;
        })
      );
      setDestinationSelected(true);
    }
    setSaveDialogOpen(false);
  };

  const handleDialogOpenChange = (open: boolean) => {
    if (!open && !destinationSelected && activeTemplateId) {
      setTemplates(
        templates.map((template) => {
          if (template.id === activeTemplateId) {
            if (previousDestination) {
              return {
                ...template,
                saveDestination: previousDestination,
              };
            } else {
              return {
                ...template,
                outputType: "table",
                saveDestination: null,
              };
            }
          }
          return template;
        })
      );
    }
    setSaveDialogOpen(open);
  };

  const handleScrape = async () => {
    setIsScraping(true);
    setScrapingComplete(false);

    try {
      // Check if chrome APIs are available
      if (typeof chrome === "undefined" || !chrome.tabs || !chrome.scripting) {
        console.log(
          "Chrome extension APIs not available - running in development mode"
        );
        setIsScraping(false);
        return;
      }

      // Get the active tab
      const [tab] = await chrome.tabs.query({
        active: true,
        currentWindow: true,
      });

      if (!tab || !tab.id) {
        console.error("No active tab found");
        setIsScraping(false);
        return;
      }

      // Execute script using the newer promise-based API
      const injectionResults = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: async () => {
          try {
            const bodyClone = document.body.cloneNode(true) as HTMLElement;

            // 1. Remove scripts, styles, and metadata
            bodyClone
              .querySelectorAll(
                "script, style, noscript, link[rel=stylesheet], meta, link[rel=icon]"
              )
              .forEach((el) => el.remove());

            // 2. Remove comments
            const removeComments = (node: Node) => {
              for (let i = node.childNodes.length - 1; i >= 0; i--) {
                const child = node.childNodes[i];
                if (child.nodeType === Node.COMMENT_NODE) {
                  node.removeChild(child);
                } else if (child.nodeType === Node.ELEMENT_NODE) {
                  removeComments(child);
                }
              }
            };
            removeComments(bodyClone);

            // 3. Remove boilerplate and media/ads
            bodyClone
              .querySelectorAll(
                "nav, header, footer, aside, menu, iframe, embed, svg, picture, audio, video, icon, form, input, button, select, textarea"
              )
              .forEach((el) => el.remove());

            // 4. Remove elements by class name patterns (ads, trackers, cookies)
            const junkClassPatterns = /(ad|banner|tracker|cookie-consent)/i;
            bodyClone.querySelectorAll("*").forEach((el) => {
              if (
                (el.className && junkClassPatterns.test(el.className)) ||
                (el.id && junkClassPatterns.test(el.id))
              ) {
                el.remove();
              }
            });

            // 5. Remove empty or hidden elements
            bodyClone.querySelectorAll("*").forEach((el) => {
              const style = window.getComputedStyle(el);
              if (
                (el.tagName === "DIV" &&
                  (el as HTMLElement).innerText.trim() === "") ||
                (el.tagName === "SPAN" &&
                  (el as HTMLElement).innerText.trim() === "") ||
                el.hasAttribute("hidden") ||
                style.display === "none" ||
                style.visibility === "hidden" ||
                el.getAttribute("aria-hidden") === "true" ||
                el.getAttribute("role") === "presentation"
              ) {
                el.remove();
              }
            });

            // 6. Strip all attributes except <a href>
            bodyClone.querySelectorAll("*").forEach((el) => {
              if (el.tagName.toLowerCase() === "a" && el.hasAttribute("href")) {
                const href = el.getAttribute("href");
                [...el.attributes].forEach((attr) => {
                  if (attr.name !== "href") el.removeAttribute(attr.name);
                });
                if (href !== null) {
                  el.setAttribute("href", href);
                }
              } else {
                [...el.attributes].forEach((attr) =>
                  el.removeAttribute(attr.name)
                );
              }
            });
            console.log("This is the bodyclone ", bodyClone.innerHTML);
            return bodyClone.innerHTML;
          } catch (err) {
            console.error("Content cleaning failed:", err);
            return {
              success: false,
              error: err instanceof Error ? err.message : String(err),
            };
          }
        },
      });

      // Check if we got results and handle the response
      if (injectionResults && injectionResults.length > 0) {
        const result = injectionResults[0].result;

        if (!result) {
          console.error("No result received from content script");
          throw new Error("Failed to execute content script");
        }

        // Make API call with cleaned HTML
        try {
          const response = await axios.post(
            "http://localhost:8080/api/scrape",
            {
              input: result,
            }
          );

          if (response && response.data) {
            setScrapedData(response.data); // ✅ Only set the data
            setScrapingComplete(true);
            setTableBottomSheetOpen(true);
          } else if (
            typeof result === "object" &&
            result !== null &&
            "error" in result
          ) {
            throw new Error(result.error || "Unknown error occurred");
          } else {
            throw new Error("Unknown error occurred");
          }
        } catch (apiError) {
          console.error("API call failed:", apiError);
          return {
            success: false,
            error:
              apiError instanceof Error ? apiError.message : String(apiError),
          };
        }
      } else {
        console.error("No injection results received");
        throw new Error("Failed to execute content script");
      }
    } catch (error) {
      console.error("Error during scraping:", error);
      // Show error message to user
      setScrapingComplete(false);
      // You might want to set an error state here for user feedback
    } finally {
      setIsScraping(false);
    }
  };

  const handleBottomSheetOpenChange = (open: boolean) => {
    setTableBottomSheetOpen(open);
    if (!open) {
      // Reset scraping states when bottom sheet is closed
      setIsScraping(false);
      setScrapingComplete(false);
    }
  };

  const hasNamedFields = (template: ScraperTemplate) => {
    return template.fields.some((field) => field.value.trim() !== "");
  };

  const selectedTemplate = templates.find((t) => t.isSelected) || templates[0];

  // Check if scrape button should be enabled
  const isScrapeEnabled = useMemo(() => {
    if (!selectedTemplate) return false;

    // If template is in manual mode, check if at least one field has text
    if (selectedTemplate.manualMode) {
      return selectedTemplate.fields.some((field) => field.value.trim() !== "");
    }

    // If not in manual mode, scrape button should be disabled
    return false;
  }, [selectedTemplate]);

  return (
    <div className="flex h-screen bg-[#121212] text-white">
      <div className="flex-1 flex">
        <div className="flex flex-col w-full">
          <Header title="AI Web Scraper" icon={<Bell className="w-4 h-4" />} />

          <div className="flex-1 overflow-auto p-2">
            <DataSourceSelector
              activeTab={activeTab}
              setActiveTab={setActiveTab}
            />

            <TemplateManager
              templates={templates}
              expandedTemplateId={expandedTemplateId}
              editingTemplateId={editingTemplateId}
              editableRef={editableRef}
              onAddTemplate={handleAddTemplate}
              onDeleteTemplate={handleDeleteTemplate}
              onTemplateClick={handleTemplateClick}
              onNameClick={handleNameClick}
              onNameChange={handleNameChange}
              onEnterManually={handleEnterManually}
              onAddField={handleAddField}
              onDeleteField={handleDeleteField}
              onFieldChange={handleFieldChange}
              onOutputTypeChange={handleOutputTypeChange}
              hasNamedFields={hasNamedFields}
            />
          </div>

          <div className="p-2">
            <Button
              className={`w-full gap-1 h-8 text-sm ${
                isScrapeEnabled && !isScraping
                  ? "bg-purple-600 hover:bg-purple-700"
                  : "bg-gray-600 hover:bg-gray-600 cursor-not-allowed opacity-50"
              }`}
              onClick={handleScrape}
              disabled={!isScrapeEnabled || isScraping}
            >
              <Wand2 className="w-3 h-3" />
              {isScraping ? "Scraping..." : "Scrape"}
            </Button>
          </div>
        </div>

        {/* Split screen results - removed since we're using bottom sheet for all results */}
      </div>

      <Sidebar />

      <SaveDestinationDialog
        open={saveDialogOpen}
        onOpenChange={handleDialogOpenChange}
        onSaveDestinationChange={handleSaveDestinationChange}
      />

      {/* Bottom Sheet for Table Results */}
      <ScrapingResults
        open={tableBottomSheetOpen}
        onOpenChange={handleBottomSheetOpenChange}
        templateName={selectedTemplate?.name || "Scraper Template"}
        data={scrapedData}
      />
    </div>
  );
}

export default App;
