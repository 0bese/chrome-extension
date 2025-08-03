import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FileSpreadsheet } from "lucide-react";

type SaveDestination = "google-sheets" | "csv";

interface SaveDestinationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaveDestinationChange: (destination: SaveDestination) => void;
}

export default function SaveDestinationDialog({
  open,
  onOpenChange,
  onSaveDestinationChange,
}: SaveDestinationDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-gray-800 border-gray-700 text-white max-w-sm p-4">
        <DialogHeader className="space-y-1">
          <DialogTitle className="text-base">Choose a destination</DialogTitle>
          <DialogDescription className="text-gray-400 text-xs">
            Select where you want to save your scraped data
          </DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-3 py-3">
          <Button
            variant="outline"
            className="flex flex-col items-center justify-center gap-2 h-24 bg-gray-900 border-gray-700 hover:bg-gray-750 hover:border-purple-500 text-xs"
            onClick={() => onSaveDestinationChange("google-sheets")}
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M19.5 3H4.5C3.67157 3 3 3.67157 3 4.5V19.5C3 20.3284 3.67157 21 4.5 21H19.5C20.3284 21 21 20.3284 21 19.5V4.5C21 3.67157 20.3284 3 19.5 3Z"
                fill="#0F9D58"
              />
              <path d="M7 7H17V17H7V7Z" fill="white" />
              <path d="M10 10H14V14H10V10Z" fill="#0F9D58" />
            </svg>
            <span className="text-sm font-medium">Google Sheets</span>
          </Button>

          <Button
            variant="outline"
            className="flex flex-col items-center justify-center gap-2 h-24 bg-gray-900 border-gray-700 hover:bg-gray-750 hover:border-purple-500 text-xs"
            onClick={() => onSaveDestinationChange("csv")}
          >
            <FileSpreadsheet className="w-6 h-6" />
            <span className="text-sm font-medium">CSV File</span>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
