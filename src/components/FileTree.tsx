"use client";

import React, { useState, useMemo } from "react";
import { Folder, FileText, ChevronRight, ChevronDown, FileCode, FileJson, FileImage, File } from "lucide-react";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";

interface FileNode {
  path: string;
  type: "blob" | "tree";
  url?: string;
  [key: string]: any;
}

interface TreeNode {
  name: string;
  path: string;
  type: "file" | "folder";
  children: TreeNode[];
  data?: FileNode;
}

interface FileTreeProps {
  files: FileNode[];
  onSelect: (file: FileNode) => void;
  selectedPath?: string;
  className?: string;
}

const getFileIcon = (name: string) => {
  if (name.endsWith(".tsx") || name.endsWith(".ts") || name.endsWith(".js") || name.endsWith(".jsx")) {
    return <FileCode className="h-5 w-5 text-green-400" />;
  }
  if (name.endsWith(".css") || name.endsWith(".scss")) {
    return <FileCode className="h-5 w-5 text-green-400/80" />;
  }
  if (name.endsWith(".json")) {
    return <FileJson className="h-5 w-5 text-green-300" />;
  }
  if (name.match(/\.(jpg|jpeg|png|gif|svg|webp)$/i)) {
    return <FileImage className="h-5 w-5 text-green-500/80" />;
  }
  return <FileText className="h-5 w-5 text-green-400/60" />;
};

const FileTreeNode = ({ 
  node, 
  depth = 0, 
  onSelect, 
  selectedPath 
}: { 
  node: TreeNode; 
  depth?: number; 
  onSelect: (file: FileNode) => void; 
  selectedPath?: string; 
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const isSelected = selectedPath === node.path;
  const hasChildren = node.children && node.children.length > 0;

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (node.type === "folder") {
      setIsExpanded(!isExpanded);
    } else if (node.data) {
      onSelect(node.data);
    }
  };

  return (
    <div>
      <div 
        className={cn(
          "flex items-center gap-2 py-2 px-3 cursor-pointer hover:bg-green-500/10 rounded-sm text-base select-none transition-colors font-mono text-green-400",
          isSelected && "bg-green-500/20 text-green-300 font-semibold border-l-2 border-green-400",
          depth > 0 && "ml-4" // Simple indentation logic, could use padding-left style for more control
        )}
        onClick={handleToggle}
        style={{ paddingLeft: `${depth * 14 + 6}px` }}
      >
        <span className="flex items-center justify-center w-5 h-5 shrink-0 text-green-400/70">
          {node.type === "folder" && (
            hasChildren ? (
              isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />
            ) : <div className="w-4" />
          )}
        </span>
        
        {node.type === "folder" ? (
          <Folder className={cn("h-5 w-5 shrink-0", isExpanded ? "text-green-400 fill-green-400/20" : "text-green-400/80")} />
        ) : (
          getFileIcon(node.name)
        )}
        
        <span className="truncate">{node.name}</span>
      </div>

      {isExpanded && node.children.length > 0 && (
        <div className="flex flex-col">
          {node.children
            .sort((a, b) => {
              // Sort folders first, then files
              if (a.type === b.type) return a.name.localeCompare(b.name);
              return a.type === "folder" ? -1 : 1;
            })
            .map((child) => (
              <FileTreeNode 
                key={child.path} 
                node={child} 
                depth={depth + 1} 
                onSelect={onSelect}
                selectedPath={selectedPath}
              />
            ))
          }
        </div>
      )}
    </div>
  );
};


export function FileTree({ files, onSelect, selectedPath, className }: FileTreeProps) {
  const tree = useMemo(() => {
    const root: TreeNode = { name: "root", path: "", type: "folder", children: [] };
    const nodeMap: Record<string, TreeNode> = { "": root };

    // Sort files by path depth to ensure parents are created before children
    const sortedFiles = [...files].sort((a, b) => a.path.localeCompare(b.path));

    sortedFiles.forEach((file) => {
        const parts = file.path.split('/');
        let currentPath = "";
        
        // Ensure all parent folders exist
        for (let i = 0; i < parts.length; i++) {
            const part = parts[i];
            const parentPath = currentPath;
            currentPath = currentPath ? `${currentPath}/${part}` : part;
            
            if (!nodeMap[currentPath]) {
                const isFile = i === parts.length - 1 && file.type === "blob";
                const newNode: TreeNode = {
                    name: part,
                    path: currentPath,
                    type: isFile ? "file" : "folder",
                    children: [],
                    data: isFile ? file : undefined
                };
                
                nodeMap[currentPath] = newNode;
                
                // Add to parent
                const parentNode = nodeMap[parentPath] || root;
                // Avoid duplicates if sorted/unsorted mix
                if (!parentNode.children.find(c => c.path === currentPath)) {
                  parentNode.children.push(newNode);
                }
            } else if (i === parts.length - 1 && file.type === "blob") {
                // Update existing node if it was created as a folder placeholder but turned out to be a file
                // (Though usually "blob" implies file and intermediate paths are folders)
                nodeMap[currentPath].type = "file";
                nodeMap[currentPath].data = file;
            }
        }
    });

    return root.children;
  }, [files]);

  if (!files || files.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-green-400/50 text-sm bg-black">
        <Folder className="h-8 w-8 mb-2 opacity-40" />
        <span className="font-mono">No files found</span>
      </div>
    );
  }

  return (
    <ScrollArea className={cn("h-full w-full bg-black", className)}>
      <div className="pb-4 bg-black">
        {tree.sort((a, b) => {
             if (a.type === b.type) return a.name.localeCompare(b.name);
             return a.type === "folder" ? -1 : 1;
        }).map((node) => (
          <FileTreeNode 
            key={node.path} 
            node={node} 
            onSelect={onSelect}
            selectedPath={selectedPath}
          />
        ))}
      </div>
    </ScrollArea>
  );
}
