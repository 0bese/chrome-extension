import { useEffect, useState } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { FileImage, ChevronDown } from "lucide-react";

interface DataSourceSelectorProps {
  activeTab: string;
  setActiveTab: (value: string) => void;
}

export function DataSourceSelector({
  activeTab,
  setActiveTab,
}: DataSourceSelectorProps) {
  const [tabTitle, setTabTitle] = useState("");
  const [tabIconUrl, setTabIconUrl] = useState<string | null>(null);
  const [isAccessible, setIsAccessible] = useState(true);

  useEffect(() => {
    const updateTabInfo = () => {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        const tab = tabs[0];
        if (!tab || tab.url?.startsWith("chrome://")) {
          setIsAccessible(false);
          setTabTitle("");
          setTabIconUrl(null);
          return;
        }

        setTabTitle(tab.title || "Untitled Page");
        setTabIconUrl(tab.favIconUrl || null);
        setIsAccessible(true);
      });
    };

    // Initial fetch
    updateTabInfo();

    // Listen for tab updates (title or favicon might change)
    const handleTabUpdate = (
      _tabId: number,
      changeInfo: chrome.tabs.TabChangeInfo,
      tab: chrome.tabs.Tab
    ) => {
      if ((tab.active && changeInfo.title) || changeInfo.favIconUrl) {
        updateTabInfo();
      }
    };

    // Listen for tab activation (user switches to a different tab)
    const handleTabActivated = () => {
      updateTabInfo();
    };

    chrome.tabs.onUpdated.addListener(handleTabUpdate);
    chrome.tabs.onActivated.addListener(handleTabActivated);

    return () => {
      chrome.tabs.onUpdated.removeListener(handleTabUpdate);
      chrome.tabs.onActivated.removeListener(handleTabActivated);
    };
  }, []);

  const renderIcon = () => {
    if (!isAccessible) {
      return <span className="text-xs">🚫</span>;
    }
    if (tabIconUrl) {
      return (
        <img
          src={tabIconUrl}
          alt="Favicon"
          className="w-5 h-5 rounded-full object-cover bg-white"
        />
      );
    }
    return (
      <div className="w-5 h-5 rounded-full bg-white flex items-center justify-center">
        <span className="text-blue-600 text-xs font-bold">
          {tabTitle?.charAt(0).toUpperCase() || "?"}
        </span>
      </div>
    );
  };

  const renderTitle = () => {
    return isAccessible
      ? tabTitle || "Untitled Page"
      : "Can't access this page";
  };

  return (
    <div className="mb-3">
      <div className="flex items-center gap-1.5 mb-2">
        <div className="flex items-center justify-center w-5 h-5 rounded-full bg-gray-700 text-white text-xs">
          1
        </div>
        <h2 className="text-sm font-semibold">Choose a Data Source</h2>
      </div>

      <div className="bg-gray-800 border-gray-700 p-0 rounded-md border">
        <div className="p-2">
          <Tabs
            defaultValue="current"
            className="mb-2"
            value={activeTab}
            onValueChange={setActiveTab}
          >
            <TabsList className="bg-transparent border-b border-gray-700 p-0 h-auto w-full justify-start rounded-none">
              <TabsTrigger
                value="current"
                className="px-2 py-1 text-xs rounded-none data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-purple-500 data-[state=active]:shadow-none"
              >
                Current Page
              </TabsTrigger>
              <TabsTrigger
                value="urls"
                className="px-2 py-1 text-xs rounded-none data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-purple-500 data-[state=active]:shadow-none"
              >
                Paste URLs
              </TabsTrigger>
              <TabsTrigger
                value="file"
                className="px-2 py-1 text-xs rounded-none data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-purple-500 data-[state=active]:shadow-none"
              >
                File & Image
              </TabsTrigger>
            </TabsList>

            <TabsContent value="current" className="mt-2">
              <div className="flex items-center gap-1.5 p-1 mb-2">
                {renderIcon()}
                <span className="text-gray-300 text-xs truncate max-w-[200px]">
                  {renderTitle()}
                </span>
              </div>
              <div className="flex items-center justify-between p-2 bg-gray-900 rounded-md">
                <span className="text-gray-300 text-xs">No pagination</span>
                <ChevronDown className="w-3 h-3 text-gray-400" />
              </div>
            </TabsContent>

            <TabsContent value="urls" className="mt-2">
              <div className="mb-2">
                <Textarea
                  className="w-full h-16 bg-gray-900 border-gray-700 rounded-md p-2 text-xs text-gray-300 focus-visible:ring-purple-500 focus-visible:ring-offset-0"
                  placeholder="Enter URLs (one per line)"
                />
              </div>
            </TabsContent>

            <TabsContent value="file" className="mt-2">
              <div className="flex items-center justify-center h-16 bg-gray-900 border border-dashed border-gray-700 rounded-md">
                <Button
                  variant="outline"
                  className="border-gray-700 text-gray-300 text-xs h-7 px-2"
                >
                  <FileImage className="mr-1 h-3 w-3" /> Upload File
                </Button>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
