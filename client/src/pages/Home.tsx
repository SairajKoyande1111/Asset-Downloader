import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion, AnimatePresence } from "framer-motion";
import { Download, Instagram, Loader2, Link2, CheckCircle2, ArrowRight } from "lucide-react";
import { downloadRequestSchema, type DownloadRequest } from "@shared/schema";
import { useDownload } from "@/hooks/use-download";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function Home() {
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const downloadMutation = useDownload();

  const form = useForm<DownloadRequest>({
    resolver: zodResolver(downloadRequestSchema),
    defaultValues: {
      url: "",
    },
  });

  const onSubmit = (data: DownloadRequest) => {
    downloadMutation.mutate(data, {
      onSuccess: (response) => {
        if (response.success && response.videoUrl) {
          setVideoUrl(response.videoUrl);
        }
      },
    });
  };

  const resetForm = () => {
    setVideoUrl(null);
    form.reset();
    downloadMutation.reset();
  };

  return (
    <div className="min-h-screen w-full relative flex items-center justify-center p-4 sm:p-6 overflow-hidden bg-background">
      {/* Decorative Background Elements */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-primary/20 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-accent/20 blur-[120px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-lg z-10"
      >
        <div className="glass-card rounded-[2rem] p-8 sm:p-10">
          <div className="flex flex-col items-center text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-tr from-primary to-accent rounded-2xl flex items-center justify-center shadow-lg shadow-primary/25 mb-6 transform -rotate-6">
              <Instagram className="w-8 h-8 text-white transform rotate-6" />
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold mb-3">
              Download <span className="text-gradient">Reels</span>
            </h1>
            <p className="text-muted-foreground text-sm sm:text-base max-w-[280px]">
              Paste any Instagram Reel link below to download the video instantly in high quality.
            </p>
          </div>

          <AnimatePresence mode="wait">
            {!videoUrl ? (
              <motion.div
                key="form"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.3 }}
              >
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                  <div className="space-y-2">
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <Link2 className="h-5 w-5 text-muted-foreground" />
                      </div>
                      <Input
                        {...form.register("url")}
                        placeholder="https://www.instagram.com/reel/..."
                        className="pl-11 h-14 bg-white/50 border-white/60 focus-visible:ring-primary/30 focus-visible:border-primary/50 rounded-xl text-base shadow-sm transition-all"
                        disabled={downloadMutation.isPending}
                        autoComplete="off"
                      />
                    </div>
                    {form.formState.errors.url && (
                      <p className="text-sm font-medium text-destructive px-1">
                        {form.formState.errors.url.message}
                      </p>
                    )}
                  </div>

                  <Button
                    type="submit"
                    disabled={downloadMutation.isPending || !form.formState.isDirty}
                    className="w-full h-14 text-base font-semibold rounded-xl bg-gradient-to-r from-primary to-accent hover:opacity-90 shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                  >
                    {downloadMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <Download className="mr-2 h-5 w-5" />
                        Download Video
                      </>
                    )}
                  </Button>

                  {downloadMutation.isError && (
                    <div className="p-4 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm text-center font-medium animate-in slide-in-from-top-2">
                      {downloadMutation.error instanceof Error 
                        ? downloadMutation.error.message 
                        : "An error occurred while fetching the video."}
                    </div>
                  )}
                </form>
              </motion.div>
            ) : (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.4, type: "spring", bounce: 0.4 }}
                className="flex flex-col items-center space-y-6 py-4"
              >
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center text-green-600 mb-2">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                
                <div className="text-center space-y-2">
                  <h3 className="text-xl font-bold text-foreground">Ready to save!</h3>
                  <p className="text-sm text-muted-foreground">
                    Your video has been successfully processed.
                  </p>
                </div>

                <div className="w-full space-y-3 pt-2">
                  <a 
                    href={videoUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex w-full items-center justify-center h-14 px-6 text-base font-semibold rounded-xl bg-foreground text-background hover:bg-foreground/90 shadow-lg shadow-black/10 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300"
                  >
                    Save Video <ArrowRight className="ml-2 h-5 w-5" />
                  </a>
                  
                  <Button
                    variant="ghost"
                    onClick={resetForm}
                    className="w-full h-12 text-muted-foreground hover:text-foreground rounded-xl"
                  >
                    Download Another
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        
        <p className="text-center text-muted-foreground/60 text-xs mt-6 font-medium">
          By using this service, you agree not to download copyrighted material without permission.
        </p>
      </motion.div>
    </div>
  );
}
