import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertCircle, RefreshCw } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  showRetry?: boolean;
}

export function ErrorState({
  title = "Configuration Required",
  message,
  onRetry,
  showRetry = true,
}: ErrorStateProps) {
  return (
    <div className="max-w-[1600px] mx-auto px-8 py-12">
      <Card className="p-8">
        <Alert variant="destructive">
          <AlertCircle className="h-5 w-5" />
          <AlertTitle className="text-lg font-semibold">{title}</AlertTitle>
          <AlertDescription className="mt-2 text-base">
            {message}
          </AlertDescription>
        </Alert>

        {showRetry && onRetry && (
          <div className="mt-6 flex justify-center">
            <Button onClick={onRetry} variant="outline" data-testid="button-retry-connection">
              <RefreshCw className="w-4 h-4 mr-2" />
              Retry Connection
            </Button>
          </div>
        )}

        <div className="mt-8 p-6 bg-muted rounded-md">
          <h3 className="text-sm font-semibold mb-3">Setup Instructions:</h3>
          <ol className="text-sm text-muted-foreground space-y-2 list-decimal list-inside">
            <li>Ensure your GoHighLevel API credentials are configured in the environment</li>
            <li>Required: GHL_API_KEY (your GoHighLevel API key)</li>
            <li>Required: GHL_LOCATION_ID (your GoHighLevel location ID)</li>
            <li>Restart the application after adding credentials</li>
          </ol>
        </div>
      </Card>
    </div>
  );
}
