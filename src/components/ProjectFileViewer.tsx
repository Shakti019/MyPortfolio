"use client";

import { useState } from "react";
import { fetchFileContent } from "@/app/actions/projects";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Loader2, Folder, FileText, Code as CodeIcon, Maximize2, Minimize2, FileImage } from "lucide-react";

interface ProjectFileViewerProps {
  files: any[];
  projectName: string;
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

// Component to render image files
function ImageViewer({ src, fileName }: { src: string; fileName: string }) {
  const [imageError, setImageError] = useState(false);
  
  // For GitHub API URLs, convert to raw content URL for image display
  const imageUrl = src.includes('api.github.com') 
    ? src.replace('api.github.com/repos', 'raw.githubusercontent.com').replace('/contents/', '/').replace('?ref=', '/').split('?')[0]
    : src;

  if (imageError) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-muted-foreground p-8">
        <FileImage className="h-12 w-12 opacity-20 mb-3" />
        <p className="text-sm">Unable to load image: {fileName}</p>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center h-full bg-muted/5 p-4">
      <img 
        src={imageUrl} 
        alt={fileName}
        onError={() => setImageError(true)}
        className="max-w-full max-h-full object-contain rounded-lg shadow-sm"
      />
    </div>
  );
}

// Component to render Jupyter notebooks
function NotebookViewer({ content }: { content: string }) {
  try {
    const notebook = JSON.parse(content);
    const cells = notebook.cells || [];

    return (
      <div className="space-y-4 p-4">
        {cells.length === 0 ? (
          <div className="text-muted-foreground text-sm">No cells found in notebook</div>
        ) : (
          cells.map((cell: any, idx: number) => (
            <div key={idx} className="border rounded-lg overflow-hidden bg-card">
              {/* Cell Type Badge */}
              <div className="bg-muted/50 px-3 py-2 border-b flex items-center gap-2">
                <span className={`text-xs font-medium px-2 py-1 rounded ${
                  cell.cell_type === 'code' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300' :
                  cell.cell_type === 'markdown' ? 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300' :
                  'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300'
                }`}>
                  {cell.cell_type}
                </span>
                <span className="text-xs text-muted-foreground">Cell {idx + 1}</span>
              </div>

              {/* Cell Source */}
              <div className="p-3">
                {cell.cell_type === 'markdown' ? (
                  <div className="text-sm text-foreground/90 whitespace-pre-wrap leading-relaxed">
                    {Array.isArray(cell.source) ? cell.source.join('') : cell.source}
                  </div>
                ) : (
                  <pre className="text-xs font-mono bg-slate-100 dark:bg-slate-900 p-3 rounded overflow-x-auto">
                    <code className="text-slate-900 dark:text-slate-100">
                      {Array.isArray(cell.source) ? cell.source.join('') : cell.source}
                    </code>
                  </pre>
                )}
              </div>

              {/* Cell Output */}
              {cell.outputs && cell.outputs.length > 0 && (
                <div className="border-t p-3 bg-muted/20">
                  <div className="text-xs text-muted-foreground mb-2 font-medium">Output:</div>
                  <div className="space-y-2">
                    {cell.outputs.map((output: any, outIdx: number) => (
                      <div key={outIdx} className="text-sm bg-background p-2 rounded border border-muted">
                        {output.output_type === 'stream' ? (
                          <pre className="text-xs font-mono whitespace-pre-wrap text-foreground/80">
                            {Array.isArray(output.text) ? output.text.join('') : output.text}
                          </pre>
                        ) : output.output_type === 'execute_result' ? (
                          <pre className="text-xs font-mono whitespace-pre-wrap text-foreground/80">
                            {JSON.stringify(output.data, null, 2)}
                          </pre>
                        ) : output.output_type === 'error' ? (
                          <div className="text-red-600 dark:text-red-400">
                            <div className="text-xs font-medium">{output.ename}: {output.evalue}</div>
                            <pre className="text-xs mt-1 whitespace-pre-wrap">
                              {output.traceback?.join('\n') || 'No traceback'}
                            </pre>
                          </div>
                        ) : (
                          <pre className="text-xs whitespace-pre-wrap">
                            {JSON.stringify(output, null, 2)}
                          </pre>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    );
  } catch (error) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-muted-foreground p-8">
        <FileText className="h-12 w-12 opacity-20 mb-3" />
        <p className="text-sm">Invalid Jupyter notebook format</p>
        <p className="text-xs text-muted-foreground/60 mt-2">Error: {(error as Error).message}</p>
      </div>
    );
  }
}

export function ProjectFileViewer({ files, projectName }: ProjectFileViewerProps) {
  const [selectedFile, setSelectedFile] = useState<any>(null);
  const [fileContent, setFileContent] = useState<string>("");
  const [isLoadingFile, setIsLoadingFile] = useState(false);
  const [isFullScreen, setIsFullScreen] = useState(false);

  // Sort files for better navigation
  const sortedFiles = Array.isArray(files) 
    ? [...files].sort((a, b) => {
        // Simple path sort; for better folder grouping, more complex logic is needed but this is a good start
        return a.path.localeCompare(b.path);
    }) 
    : [];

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

  const toggleFullScreen = () => {
    setIsFullScreen(!isFullScreen);
  };

  return (
    <div className={`
      grid grid-cols-1 md:grid-cols-4 gap-0 border overflow-hidden bg-background shadow-sm transition-all duration-300
      ${isFullScreen ? 'fixed inset-0 z-50 h-screen w-screen rounded-none' : 'h-[600px] rounded-lg relative'}
    `}>
        {/* Sidebar: File List */}
        <div className="md:border-r md:col-span-1 bg-muted/5 flex flex-col h-[200px] md:h-full overflow-hidden">
            <div className="p-3 border-b bg-muted/10 font-medium text-sm flex justify-between items-center sticky top-0">
                <span className="flex items-center gap-2 text-muted-foreground"><Folder className="h-4 w-4" /> Explorer</span>
                <div className="flex items-center gap-1">
                    {selectedFile && (
                        <Button variant="ghost" size="sm" className="h-6 text-xs px-2 hover:bg-muted" onClick={() => { setSelectedFile(null); setFileContent(""); }}>
                            Close
                        </Button>
                    )}
                </div>
            </div>
            
            <ScrollArea className="flex-1">
                <div className="p-2 space-y-0.5">
                    {sortedFiles.length > 0 ? (
                        sortedFiles.map((file: any) => {
                            const depth = file.path.split('/').length - 1;
                            const isSelected = selectedFile?.path === file.path;
                            const name = file.path.split('/').pop();
                            const fileType = getFileType(file.path);
                            
                            // Get appropriate icon
                            const getIcon = () => {
                              if (file.type === 'tree') return <Folder className="h-3 w-3 text-blue-500 shrink-0 fill-blue-500/20" />;
                              if (fileType === 'image') return <FileImage className="h-3 w-3 shrink-0 text-amber-500" />;
                              return <FileText className="h-3 w-3 shrink-0" />;
                            };
                            
                            return (
                            <div 
                                key={file.path} 
                                onClick={() => handleFileSelect(file)}
                                style={{ paddingLeft: `${depth * 12 + 8}px` }}
                                className={`
                                    flex items-center gap-2 p-1.5 rounded-md cursor-pointer transition-colors text-xs select-none
                                    ${isSelected ? 'bg-primary/10 text-primary font-medium' : 'hover:bg-muted text-muted-foreground'}
                                    ${file.type !== 'blob' ? 'opacity-80' : ''}
                                `}
                            >
                                {getIcon()}
                                <span className={`truncate ${file.type === 'tree' ? 'font-medium' : ''}`}>{name}</span>
                            </div>
                        )})
                    ) : (
                        <div className="flex flex-col items-center justify-center p-8 text-center text-muted-foreground gap-2">
                             <Folder className="h-8 w-8 opacity-20" />
                             <p className="text-xs">No file structure available.</p>
                        </div>
                    )}
                </div>
            </ScrollArea>
        </div>

        {/* Content Area */}
        <div className="md:col-span-3 flex flex-col h-full bg-card relative overflow-hidden">
             <div className="p-3 border-b bg-muted/10 font-medium text-sm flex items-center justify-between gap-2 min-h-[45px]">
                <div className="flex items-center gap-2 overflow-hidden">
                    {selectedFile ? (
                        <>
                          {(() => {
                            const fileType = getFileType(selectedFile.path);
                            if (fileType === 'image') {
                              return <FileImage className="h-4 w-4 text-amber-500" />;
                            }
                            return <FileText className="h-4 w-4 text-primary" />;
                          })()}
                          <span className="truncate">{selectedFile.path}</span>
                        </>
                    ) : (
                        <span className="text-muted-foreground flex items-center gap-2"><CodeIcon className="h-4 w-4" /> Code Viewer</span>
                    )}
                </div>
                <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-8 w-8 shrink-0 hover:bg-muted ml-auto" 
                    onClick={toggleFullScreen}
                    title={isFullScreen ? "Exit Full Screen" : "Full Screen"}
                >
                    {isFullScreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
                </Button>
             </div>
             
             <ScrollArea className="flex-1 w-full relative">
                {selectedFile ? (
                    <div className="min-w-full inline-block h-full">
                         {isLoadingFile ? (
                             <div className="absolute inset-0 flex flex-col items-center justify-center text-muted-foreground gap-2 bg-background/50 backdrop-blur-sm z-10 h-full w-full">
                                 <Loader2 className="h-8 w-8 animate-spin text-primary" /> 
                                 <span className="text-xs font-medium">Fetching from GitHub...</span>
                             </div>
                         ) : (
                            (() => {
                              const fileType = getFileType(selectedFile.path);
                              
                              if (fileType === 'image') {
                                return <ImageViewer src={selectedFile.url} fileName={selectedFile.path.split('/').pop() || 'image'} />;
                              }
                              
                              if (fileType === 'notebook') {
                                return <NotebookViewer content={fileContent} />;
                              }
                              
                              // Default: text/code rendering
                              return (
                                <pre className="text-sm font-mono tab-4 leading-relaxed bg-transparent p-4 border-0 overflow-auto whitespace-pre-wrap">
                                  {fileContent}
                                </pre>
                              );
                            })()
                         )}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center h-full text-muted-foreground p-8 text-center bg-muted/5">
                        <div className="h-16 w-16 bg-muted rounded-full flex items-center justify-center mb-4">
                            <FileText className="h-8 w-8 opacity-50" />
                        </div>
                        <h3 className="font-medium mb-1">Select a file</h3>
                        <p className="text-sm max-w-xs mx-auto">Browse the project structure on the left to view source code, images, and Jupyter notebooks directly from GitHub.</p>
                    </div>
                )}
             </ScrollArea>
        </div>
    </div>
  );
}

function Code({ className }: { className?: string }) {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
      >
        <polyline points="16 18 22 12 16 6" />
        <polyline points="8 6 2 12 8 18" />
      </svg>
    )
  }