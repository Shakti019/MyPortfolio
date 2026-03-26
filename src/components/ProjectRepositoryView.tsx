"use client";

import { useState } from "react";
import Link from "next/link";
import { fetchFileContent } from "@/app/actions/projects";
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card, CardContent } from "@/components/ui/card";
import { FileTree } from "@/components/FileTree";
import { LivePreviewModal } from "@/components/LivePreviewModal";
import { Loader2, Folder, FileText, Code, Github, Globe, Calendar, ArrowLeft, Maximize2, Minimize2, Home, FileImage } from "lucide-react";
import Image from "next/image";

interface ProjectRepositoryViewProps {
  project: any;
}

// Helper function to detect file type
function getFileType(path: string): 'image' | 'notebook' | 'code' | 'text' {
  const ext = path.split('.').pop()?.toLowerCase() || '';
  
  if (['jpg', 'jpeg', 'png', 'gif', 'svg', 'webp', 'bmp'].includes(ext)) {
    return 'image';
  }
  if (ext === 'ipynb') {
    return 'notebook';
  }
  if (['js', 'jsx', 'ts', 'tsx', 'py', 'java', 'cpp', 'c', 'cs', 'rb', 'go', 'rs', 'php', 'json', 'xml', 'html', 'css', 'scss', 'yml', 'yaml'].includes(ext)) {
    return 'code';
  }
  return 'text';
}

// Component to render Jupyter notebooks with terminal theme
function NotebookViewerTerminal({ content }: { content: string }) {
  try {
    const notebook = JSON.parse(content);
    const cells = notebook.cells || [];

    return (
      <div className="space-y-3">
        {cells.length === 0 ? (
          <div className="text-green-400/60 text-sm font-mono">No cells found in notebook</div>
        ) : (
          cells.map((cell: any, idx: number) => (
            <div key={idx} className="border border-green-500/20 rounded-lg overflow-hidden">
              {/* Cell Type Badge */}
              <div className="bg-green-500/10 px-4 py-2 border-b border-green-500/20 flex items-center gap-2">
                <span className={`text-xs font-bold px-2 py-1 rounded ${
                  cell.cell_type === 'code' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'
                }`}>
                  [{cell.cell_type.toUpperCase()}]
                </span>
                <span className="text-xs text-green-400/60 font-mono">Cell {idx + 1}</span>
              </div>

              {/* Cell Source */}
              <div className="p-4 bg-black">
                <pre className="text-green-400 font-mono text-sm whitespace-pre-wrap break-words leading-relaxed">
                  {Array.isArray(cell.source) ? cell.source.join('') : cell.source}
                </pre>
              </div>

              {/* Cell Output */}
              {cell.outputs && cell.outputs.length > 0 && (
                <div className="border-t border-green-500/20 p-4 bg-black/50">
                  <div className="text-xs text-green-400/50 font-mono mb-2">--- Output ---</div>
                  {cell.outputs.map((output: any, outIdx: number) => (
                    <div key={outIdx} className="mb-2">
                      {output.output_type === 'stream' ? (
                        <pre className="text-green-400/80 font-mono text-sm whitespace-pre-wrap break-words">
                          {Array.isArray(output.text) ? output.text.join('') : output.text}
                        </pre>
                      ) : output.output_type === 'execute_result' ? (
                        <pre className="text-green-400/80 font-mono text-sm whitespace-pre-wrap break-words">
                          {JSON.stringify(output.data, null, 2)}
                        </pre>
                      ) : output.output_type === 'error' ? (
                        <div className="text-red-400 font-mono text-sm">
                          <div className="font-bold">{output.ename}: {output.evalue}</div>
                          <pre className="text-xs mt-1 whitespace-pre-wrap break-words">
                            {output.traceback?.join('\n') || 'No traceback'}
                          </pre>
                        </div>
                      ) : null}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    );
  } catch (error) {
    return (
      <div className="text-red-400 font-mono text-sm">
        Error parsing notebook: {(error as Error).message}
      </div>
    );
  }
}

// Component to render images with terminal theme
function ImageViewerTerminal({ src, fileName }: { src: string; fileName: string }) {
  const [imageError, setImageError] = useState(false);
  
  const imageUrl = src.includes('api.github.com') 
    ? src.replace('api.github.com/repos', 'raw.githubusercontent.com').replace('/contents/', '/').replace('?ref=', '/').split('?')[0]
    : src;

  if (imageError) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-green-400/50 p-8">
        <FileImage className="h-12 w-12 opacity-20 mb-3" />
        <p className="text-sm font-mono">Unable to load image: {fileName}</p>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center h-full bg-black/50 p-4 border border-green-500/20 rounded-lg">
      <img 
        src={imageUrl} 
        alt={fileName}
        onError={() => setImageError(true)}
        className="max-w-full max-h-full object-contain rounded-lg"
      />
    </div>
  );
}

export function ProjectRepositoryView({ project }: ProjectRepositoryViewProps) {
  const [selectedFile, setSelectedFile] = useState<any>(null);
  const [fileContent, setFileContent] = useState<string>("");
  const [isLoadingFile, setIsLoadingFile] = useState(false);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [isLivePreviewOpen, setIsLivePreviewOpen] = useState(false);

  // Parse file structure if it's a string (backwards compatibility)
  const files = typeof project.fileStructure === 'string' 
    ? JSON.parse(project.fileStructure) 
    : project.fileStructure || [];

  const handleFileSelect = async (file: any) => {
    if (file.type !== 'blob') return;
                
    setSelectedFile(file);
    setIsLoadingFile(true);
    setFileContent("");
    
    try {
      const content = await fetchFileContent(file.url);
      setFileContent(content);
    } catch (e) {
      setFileContent("Error loading content.");
    } finally {
      setIsLoadingFile(false);
    }
  };

  const handleCloseFile = () => {
    setSelectedFile(null);
    setFileContent("");
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return "Present";
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className={`
      flex flex-col md:flex-row h-full w-full bg-black overflow-hidden relative
      ${isFullScreen ? 'fixed inset-0 z-[100] h-screen w-screen rounded-none m-0' : ''}
    `}>
      {/* LEFT SIDEBAR: File Explorer */}
      <div className="w-full md:w-[300px] border-r border-green-500/20 bg-black flex flex-col h-full overflow-hidden shrink-0">
        <div className="p-3 border-b border-green-500/20 font-medium text-sm flex items-center justify-between h-[50px] bg-black/80">
          <span className="flex items-center gap-2 text-green-400 font-semibold font-mono">
            <Folder className="h-4 w-4" /> Files
          </span>
          <Badge variant="outline" className="text-[10px] h-5 px-1.5 font-normal bg-green-500/10 border-green-500/30 text-green-400">
             {files.length} items
          </Badge>
        </div>

        <div className="flex-1 overflow-hidden h-full">
          <FileTree 
             files={files} 
             onSelect={handleFileSelect} 
             selectedPath={selectedFile?.path}
          />
        </div>
      </div>

      {/* RIGHT SIDE: Content Area */}
      <div className="flex-1 flex flex-col h-full bg-black min-w-0 overflow-hidden relative">
        
        {/* Top Bar */}
        <div className="h-[60px] border-b border-green-500/20 flex items-center justify-between px-6 bg-black/80 backdrop-blur shrink-0">
           <div className="flex items-center gap-3 overflow-hidden">
              {selectedFile ? (
                <>
                   <Button variant="ghost" size="sm" onClick={handleCloseFile} className="h-9 px-3 text-green-400 -ml-2 hover:bg-green-500/10 font-mono text-base">
                      <ArrowLeft className="h-5 w-5 mr-2" /> Back
                   </Button>
                   <span className="text-base font-mono truncate text-green-400 animate-in fade-in slide-in-from-left-2 font-semibold">
                      {selectedFile.path}
                   </span>
                </>
              ) : (
                <div className="flex items-center gap-2">
                   <Home className="h-5 w-5 text-green-400" />
                   <span className="text-base font-mono text-green-400 font-semibold">Project Overview</span>
                </div>
              )}
           </div>
           
           <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" className="h-10 w-10 text-green-400 hover:bg-green-500/10" onClick={() => setIsFullScreen(!isFullScreen)}>
                 {isFullScreen ? <Minimize2 className="h-5 w-5" /> : <Maximize2 className="h-5 w-5" />}
              </Button>
           </div>
        </div>

        {/* Main Content */}
        <ScrollArea className="flex-1 h-full w-full bg-black">
            {selectedFile ? (
                // FILE VIEWER
                <div className="h-full min-h-[500px] bg-black">
                    {isLoadingFile ? (
                         <div className="flex flex-col items-center justify-center h-[400px] text-green-400/60 gap-3">
                             <Loader2 className="h-8 w-8 animate-spin text-green-400" />
                             <p className="text-sm font-mono">Fetching content...</p>
                         </div>
                    ) : (
                         <div className="p-8 md:p-12">
                            {selectedFile && getFileType(selectedFile.path) === 'image' ? (
                              <ImageViewerTerminal src={selectedFile.url} fileName={selectedFile.name} />
                            ) : selectedFile && getFileType(selectedFile.path) === 'notebook' ? (
                              <div className="bg-black border border-green-500/20 rounded-lg p-6">
                                <NotebookViewerTerminal content={fileContent} />
                              </div>
                            ) : (
                              <pre className="font-mono text-green-400 text-base overflow-auto leading-relaxed whitespace-pre-wrap break-words bg-black p-6 rounded-lg border border-green-500/20 shadow-[0_0_30px_rgba(34,197,94,0.1)]">
                                <code>{fileContent || "Empty file"}</code>
                              </pre>
                            )}
                         </div>
                    )}
                </div>
            ) : (
                // PROJECT DETAILS (Default View)
                <div className="w-full bg-black overflow-auto">
                    <div className="p-8 md:p-16 space-y-12 animate-in fade-in duration-300 bg-black">
                    
                    {/* Header Info */}
                    <div className="space-y-6 border-b border-green-500/20 pb-8">
                        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                             <div className="flex-1">
                                 <h1 className="text-5xl md:text-7xl font-black tracking-tight text-green-400 font-mono drop-shadow-lg leading-tight">{project.title}</h1>
                                 <div className="flex items-center gap-3 text-lg text-green-400/70 mt-4 font-mono">
                                     <Calendar className="h-5 w-5" />
                                     <span>{formatDate(project.startDate)} - {formatDate(project.endDate)}</span>
                                 </div>
                             </div>
                             <div className="flex gap-3 shrink-0">
                                {project.githubUrl && (
                                    <Link 
                                      href={project.githubUrl} 
                                      target="_blank"
                                      className={buttonVariants({ size: "lg", className: "bg-green-600 hover:bg-green-500 text-black font-black border-green-500 text-base px-6 py-3" })}
                                    >
                                        <Github className="mr-2 h-5 w-5" /> Source
                                    </Link>
                                )}
                                {project.liveUrl && (
                                    <Button 
                                      onClick={() => setIsLivePreviewOpen(true)}
                                      className="bg-green-600 hover:bg-green-500 text-black font-black text-base px-6 py-3 h-auto"
                                    >
                                        <Globe className="mr-2 h-5 w-5" /> Live Demo
                                    </Button>
                                )}
                             </div>
                        </div>

                        <div className="flex flex-wrap gap-3 pt-4">
                        {project.tags?.map((tag: string) => (
                            <Badge key={tag} className="bg-green-500/20 border-green-500/50 text-green-400 font-mono text-sm px-4 py-2 text-base">
                            {tag}
                            </Badge>
                        ))}
                        </div>
                    
                        <p className="text-2xl text-green-400/85 leading-relaxed font-mono mt-6">
                            {project.description}
                        </p>
                    </div>

                    {/* Image */}
                    {project.image && (
                        <div className="rounded-xl overflow-hidden border-2 border-green-500/30 bg-black/50 shadow-[0_0_40px_rgba(34,197,94,0.15)] aspect-video relative group w-full">
                            <Image 
                                src={project.image} 
                                alt={project.title} 
                                fill
                                className="object-cover transition-transform duration-700 group-hover:scale-105 opacity-90"
                            />
                        </div>
                    )}

                    {/* Readme Content */}
                    {project.readme && (
                        <div className="pt-8 border-t border-green-500/20">
                            <h3 className="text-4xl font-black mb-8 flex items-center gap-3 text-green-400 font-mono">
                                <FileText className="h-7 w-7" /> 
                                README.md
                            </h3>
                            <div className="prose prose-invert max-w-none bg-black p-8 rounded-xl border border-green-500/20 shadow-[0_0_20px_rgba(34,197,94,0.05)] overflow-hidden">
                                <pre className="font-mono text-green-400 text-lg overflow-auto whitespace-pre-wrap break-words leading-relaxed">
                                    {project.readme}
                                </pre>
                            </div>
                        </div>
                    )}
                    </div>
                </div>
            )}
        </ScrollArea>
      </div>

      {/* Live Preview Modal */}
      {project.liveUrl && (
        <LivePreviewModal
          isOpen={isLivePreviewOpen}
          onClose={() => setIsLivePreviewOpen(false)}
          liveUrl={project.liveUrl}
          projectTitle={project.title}
        />
      )}
    </div>
  );
}
