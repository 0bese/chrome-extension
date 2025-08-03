import { Button } from "@/components/ui/button";
import {
  Sheet as SheetComponent,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useState, useMemo } from "react";
import {
  X,
  ChevronLeft,
  ChevronRight,
  ArrowUpRightFromSquare,
} from "lucide-react";

interface ScrapingResultsProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  templateName: string;
  data: {
    extractedData: Record<string, any>[];
    metadata?: {
      totalRecords: number;
      extractedAt?: string;
    };
    error?: string;
  };
}

export function ScrapingResults({
  open,
  onOpenChange,
  templateName,
  data,
}: ScrapingResultsProps) {
  const { extractedData = [], metadata, error } = data;
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 100;
  const totalItems = extractedData.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);

  // Calculate paginated data
  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return extractedData.slice(startIndex, endIndex);
  }, [extractedData, currentPage, itemsPerPage]);

  // Reset to first page when data changes
  useState(() => {
    setCurrentPage(1);
  });

  const handlePreviousPage = () => {
    setCurrentPage((prev) => Math.max(prev - 1, 1));
  };

  const handleNextPage = () => {
    setCurrentPage((prev) => Math.min(prev + 1, totalPages));
  };

  const goToPage = (page: number) => {
    setCurrentPage(page);
  };

  // Generate page numbers for pagination
  const getPageNumbers = () => {
    const pages = [];
    const maxVisiblePages = 5;

    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      const start = Math.max(1, currentPage - 2);
      const end = Math.min(totalPages, start + maxVisiblePages - 1);

      for (let i = start; i <= end; i++) {
        pages.push(i);
      }
    }

    return pages;
  };

  const pageNumbers = getPageNumbers();
  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, totalItems);

  return (
    <SheetComponent open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        className="h-[95vh] bg-[#121212] border-gray-800 p-2 flex flex-col"
      >
        <SheetHeader className="flex-shrink-0">
          <div className="flex items-center justify-between">
            <SheetTitle className="text-white font-semibold">
              {templateName}
            </SheetTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onOpenChange(false)}
              className="text-gray-400"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </SheetHeader>

        <div className="flex-1 flex justify-center items-stretch min-h-0">
          <Card className="bg-gray-900 border-gray-700 w-full max-w-none gap-2 flex flex-col min-h-0 p-2">
            <CardHeader className="flex-shrink-0 px-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-white text-lg">
                  {error
                    ? "Error"
                    : `Scraped Data (${totalItems} rows)${
                        metadata?.extractedAt
                          ? ` – Extracted at ${metadata.extractedAt}`
                          : ""
                      }`}
                </CardTitle>

                <Button
                  variant="ghost"
                  size="sm"
                  className="text-gray-400 hover:cursor-pointer"
                  onClick={() => window.open("", "_blank")} // TODO: replace with logic
                >
                  <ArrowUpRightFromSquare className="w-4 h-4" />
                </Button>
              </div>
            </CardHeader>

            <CardContent className="flex-1 flex flex-col gap-2 min-h-0 p-0">
              <div className="flex justify-end flex-shrink-0"></div>

              <div className="rounded-md border border-gray-700 flex-1 min-h-0 overflow-hidden">
                <div className="h-full overflow-auto">
                  {data.error ? (
                    <div className="text-gray-400 text-center py-8">
                      {data.error}
                    </div>
                  ) : (
                    <Table>
                      <TableHeader className="sticky top-0 bg-gray-900 z-10">
                        <TableRow className="border-gray-700 hover:bg-gray-800">
                          {extractedData.length > 0 &&
                            Object.keys(extractedData[0]).map((key) => (
                              <TableHead
                                key={key}
                                className="text-gray-300 font-medium bg-gray-900 whitespace-nowrap"
                              >
                                {key.charAt(0).toUpperCase() + key.slice(1)}
                              </TableHead>
                            ))}
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {paginatedData.map((row, index) => (
                          <TableRow
                            key={index}
                            className="border-gray-700 hover:bg-gray-800"
                          >
                            {Object.values(row).map((value, cellIndex) => (
                              <TableCell
                                key={cellIndex}
                                className="text-gray-100 whitespace-nowrap"
                              >
                                {String(value)}
                              </TableCell>
                            ))}
                          </TableRow>
                        ))}
                        {paginatedData.length === 0 && (
                          <TableRow>
                            <TableCell
                              colSpan={
                                extractedData.length > 0
                                  ? Object.keys(extractedData[0]).length
                                  : 1
                              }
                              className="text-center text-gray-400 py-8"
                            >
                              No data available
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  )}
                </div>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex-shrink-0">
                  <div className="flex items-center justify-center mt-2 px-2">
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={handlePreviousPage}
                        disabled={currentPage === 1}
                        className="text-gray-400"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </Button>

                      <div className="flex space-x-1">
                        {pageNumbers.map((page) => (
                          <Button
                            key={page}
                            variant={currentPage === page ? "default" : "ghost"}
                            size="sm"
                            onClick={() => goToPage(page)}
                            className={
                              currentPage === page
                                ? "bg-purple-600 hover:bg-purple-700 text-white"
                                : "text-gray-300"
                            }
                          >
                            {page}
                          </Button>
                        ))}
                      </div>

                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={handleNextPage}
                        disabled={currentPage === totalPages}
                        className="text-gray-400"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                  <div className="flex justify-between mx-2">
                    <div className="text-sm text-gray-400">
                      Showing {startItem}-{endItem} of {totalItems}
                    </div>
                    <div className="text-sm text-gray-400 text-center">
                      Page {currentPage} of {totalPages}
                    </div>
                  </div>
                </div>
              )}

              {/* Copy & Download */}
              <div className="flex-shrink-0 flex justify-end gap-2 px-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="bg-gray-800 border-gray-600 text-gray-300"
                  onClick={() => {
                    navigator.clipboard.writeText(
                      JSON.stringify(extractedData, null, 2)
                    );
                  }}
                >
                  Copy
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="bg-gray-800 border-gray-600 text-gray-300"
                  onClick={() => {
                    const blob = new Blob(
                      [JSON.stringify(extractedData, null, 2)],
                      {
                        type: "application/json",
                      }
                    );
                    const url = URL.createObjectURL(blob);
                    const link = document.createElement("a");
                    link.href = url;
                    link.download = `${templateName}_data.json`;
                    link.click();
                    URL.revokeObjectURL(url);
                  }}
                >
                  Download
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </SheetContent>
    </SheetComponent>
  );
}
