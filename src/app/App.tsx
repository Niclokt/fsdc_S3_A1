import { useState, useRef, useMemo } from 'react';
import { DndProvider, useDrag } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { Resizable } from 're-resizable';
import { Plus, Image as ImageIcon, Search, X, Trash2, MessageSquare, Send, Edit2, Check } from 'lucide-react';
import { Button } from './components/ui/button';
import { Textarea } from './components/ui/textarea';
import { Input } from './components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';

// Type definitions
interface Comment {
  id: string;
  text: string;
  timestamp: Date;
}

interface Note {
  id: string;
  content: string;
  x: number;
  y: number;
  color: string;
  comments: Comment[];
}

interface ImagePinData {
  id: string;
  imageUrl: string;
  x: number;
  y: number;
  width: number;
  height: number;
  comments: Comment[];
}

// Constants
const COLORS = [
  '#FEF3C7', // Yellow
  '#DBEAFE', // Blue
  '#FCE7F3', // Pink
  '#D1FAE5', // Green
  '#E0E7FF', // Indigo
  '#FED7AA', // Orange
  '#E9D5FF', // Purple
  '#FBCFE8', // Rose
];

// PostItNote Component
interface PostItNoteProps {
  note: Note;
  onMove: (id: string, x: number, y: number) => void;
  onDelete: (id: string) => void;
  onEdit: (id: string, content: string) => void;
  onAddComment: (id: string, text: string) => void;
  onDeleteComment: (noteId: string, commentId: string) => void;
}

function PostItNote({ note, onMove, onDelete, onEdit, onAddComment, onDeleteComment }: PostItNoteProps) {
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(note.content);
  const noteRef = useRef<HTMLDivElement>(null);

  const [{ isDragging }, drag] = useDrag(() => ({
    type: 'NOTE',
    item: () => ({
      id: note.id,
      type: 'NOTE',
    }),
    end: (item, monitor) => {
      const dropResult = monitor.getDropResult();
      const didDrop = monitor.didDrop();
      
      if (!didDrop) {
        const clientOffset = monitor.getClientOffset();
        if (clientOffset) {
          const scrollX = window.pageXOffset || document.documentElement.scrollLeft;
          const scrollY = window.pageYOffset || document.documentElement.scrollTop;
          const newX = Math.max(0, clientOffset.x + scrollX - 120);
          const newY = Math.max(0, clientOffset.y + scrollY - 120);
          onMove(note.id, newX, newY);
        }
      }
    },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  }), [note.id, onMove]);

  drag(noteRef);

  const handleAddComment = () => {
    if (commentText.trim()) {
      onAddComment(note.id, commentText.trim());
      setCommentText('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleAddComment();
    }
  };

  const handleSaveEdit = () => {
    if (editContent.trim()) {
      onEdit(note.id, editContent.trim());
      setIsEditing(false);
    }
  };

  const handleCancelEdit = () => {
    setEditContent(note.content);
    setIsEditing(false);
  };

  return (
    <div
      ref={noteRef}
      className="absolute cursor-move shadow-lg"
      style={{
        left: `${note.x}px`,
        top: `${note.y}px`,
        opacity: isDragging ? 0.5 : 1,
        backgroundColor: note.color,
        width: '240px',
        minHeight: '240px',
      }}
    >
      <div className="p-4 h-full flex flex-col">
        {/* Header with buttons */}
        <div className="flex justify-between items-start mb-3">
          <div className="flex items-center gap-1">
            <button
              onClick={() => setShowComments(!showComments)}
              className="hover:bg-black/5 p-1 rounded transition-colors"
              title="Toggle comments"
            >
              <MessageSquare className="w-4 h-4" />
              {note.comments.length > 0 && (
                <span className="text-xs ml-1">({note.comments.length})</span>
              )}
            </button>
            {!isEditing && (
              <button
                onClick={() => {
                  setIsEditing(true);
                  setEditContent(note.content);
                }}
                className="hover:bg-black/5 p-1 rounded transition-colors"
                title="Edit note"
              >
                <Edit2 className="w-4 h-4" />
              </button>
            )}
          </div>
          <button
            onClick={() => onDelete(note.id)}
            className="hover:bg-black/10 p-1 rounded transition-colors"
            title="Delete note"
          >
            <Trash2 className="w-4 h-4 text-red-600" />
          </button>
        </div>

        {/* Note content */}
        <div className="flex-1 mb-3">
          {isEditing ? (
            <div className="space-y-2">
              <Textarea
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                className="text-sm min-h-24 bg-white/50 border-black/20 resize-none"
                autoFocus
              />
              <div className="flex gap-1">
                <Button
                  size="sm"
                  onClick={handleSaveEdit}
                  className="h-7 px-2 flex-1 gap-1"
                  disabled={!editContent.trim()}
                >
                  <Check className="w-3 h-3" />
                  Save
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleCancelEdit}
                  className="h-7 px-2 gap-1"
                >
                  <X className="w-3 h-3" />
                </Button>
              </div>
            </div>
          ) : (
            <p className="text-sm whitespace-pre-wrap break-words">{note.content}</p>
          )}
        </div>

        {/* Comments section */}
        {showComments && (
          <div className="border-t border-black/10 pt-3 mt-auto">
            <div className="space-y-2 mb-3 max-h-32 overflow-y-auto">
              {note.comments.length === 0 ? (
                <p className="text-xs text-black/50 italic">No comments yet</p>
              ) : (
                note.comments.map((comment) => (
                  <div key={comment.id} className="bg-black/5 p-2 rounded text-xs group relative">
                    <p className="pr-6">{comment.text}</p>
                    <button
                      onClick={() => onDeleteComment(note.id, comment.id)}
                      className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity"
                      title="Delete comment"
                    >
                      <Trash2 className="w-3 h-3 text-red-600" />
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Add comment input */}
            <div className="flex gap-1">
              <Input
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Add a comment..."
                className="text-xs h-7 bg-white/50 border-black/20"
              />
              <Button
                size="sm"
                onClick={handleAddComment}
                className="h-7 px-2"
                disabled={!commentText.trim()}
              >
                <Send className="w-3 h-3" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ImagePin Component
interface ImagePinProps {
  pin: ImagePinData;
  onMove: (id: string, x: number, y: number) => void;
  onDelete: (id: string) => void;
  onResize: (id: string, width: number, height: number) => void;
  onAddComment: (id: string, text: string) => void;
  onDeleteComment: (pinId: string, commentId: string) => void;
}

function ImagePin({ pin, onMove, onDelete, onResize, onAddComment, onDeleteComment }: ImagePinProps) {
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const pinRef = useRef<HTMLDivElement>(null);

  const [{ isDragging }, drag] = useDrag(() => ({
    type: 'IMAGE',
    item: () => ({
      id: pin.id,
      type: 'IMAGE',
    }),
    end: (item, monitor) => {
      const dropResult = monitor.getDropResult();
      const didDrop = monitor.didDrop();
      
      if (!didDrop) {
        const clientOffset = monitor.getClientOffset();
        if (clientOffset) {
          const scrollX = window.pageXOffset || document.documentElement.scrollLeft;
          const scrollY = window.pageYOffset || document.documentElement.scrollTop;
          const newX = Math.max(0, clientOffset.x + scrollX - 140);
          const newY = Math.max(0, clientOffset.y + scrollY - 140);
          onMove(pin.id, newX, newY);
        }
      }
    },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  }), [pin.id, onMove]);

  drag(pinRef);

  const handleAddComment = () => {
    if (commentText.trim()) {
      onAddComment(pin.id, commentText.trim());
      setCommentText('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleAddComment();
    }
  };

  return (
    <Resizable
      size={{ width: pin.width, height: pin.height }}
      onResizeStop={(e, direction, ref, d) => {
        onResize(pin.id, pin.width + d.width, pin.height + d.height);
      }}
      minWidth={200}
      minHeight={200}
      style={{
        position: 'absolute',
        left: `${pin.x}px`,
        top: `${pin.y}px`,
        opacity: isDragging ? 0.5 : 1,
      }}
      enable={{
        top: true,
        right: true,
        bottom: true,
        left: true,
        topRight: true,
        bottomRight: true,
        bottomLeft: true,
        topLeft: true,
      }}
    >
      <div ref={pinRef} className="h-full w-full bg-white shadow-lg rounded-lg overflow-hidden flex flex-col">
        {/* Image */}
        <div className="relative flex-1">
          <img
            src={pin.imageUrl}
            alt="Pinned"
            className="w-full h-full object-cover"
          />
          
          {/* Action buttons overlay */}
          <div className="absolute top-2 right-2 flex gap-1">
            <button
              onClick={() => setShowComments(!showComments)}
              className="bg-white/90 hover:bg-white p-2 rounded-full shadow-md transition-colors"
              title="Toggle comments"
            >
              <MessageSquare className="w-4 h-4" />
              {pin.comments.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-blue-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {pin.comments.length}
                </span>
              )}
            </button>
            <button
              onClick={() => onDelete(pin.id)}
              className="bg-white/90 hover:bg-white p-2 rounded-full shadow-md transition-colors"
              title="Delete image"
            >
              <Trash2 className="w-4 h-4 text-red-600" />
            </button>
          </div>
        </div>

        {/* Comments section */}
        {showComments && (
          <div className="p-4 border-t">
            <div className="space-y-2 mb-3 max-h-32 overflow-y-auto">
              {pin.comments.length === 0 ? (
                <p className="text-xs text-slate-400 italic">No comments yet</p>
              ) : (
                pin.comments.map((comment) => (
                  <div key={comment.id} className="bg-slate-50 p-2 rounded text-xs group relative">
                    <p className="pr-6">{comment.text}</p>
                    <button
                      onClick={() => onDeleteComment(pin.id, comment.id)}
                      className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity"
                      title="Delete comment"
                    >
                      <Trash2 className="w-3 h-3 text-red-600" />
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Add comment input */}
            <div className="flex gap-1">
              <Input
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Add a comment..."
                className="text-xs h-7"
              />
              <Button
                size="sm"
                onClick={handleAddComment}
                className="h-7 px-2"
                disabled={!commentText.trim()}
              >
                <Send className="w-3 h-3" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </Resizable>
  );
}

// Main App Component
function App() {
  const [notes, setNotes] = useState<Note[]>([
    {
      id: '1',
      content: 'Welcome to the Pin Board!\n\nDrag me around and add comments! 🎉',
      x: 100,
      y: 100,
      color: COLORS[0],
      comments: [
        {
          id: 'c1',
          text: 'This is a sample comment!',
          timestamp: new Date(),
        },
      ],
    },
    {
      id: '2',
      content: 'Project ideas:\n- Build a mobile app\n- Create a design system\n- Launch new website',
      x: 400,
      y: 150,
      color: COLORS[1],
      comments: [],
    },
    {
      id: '3',
      content: 'Meeting notes:\nDiscuss Q1 goals and team objectives',
      x: 700,
      y: 200,
      color: COLORS[2],
      comments: [],
    },
  ]);

  const [imagePins, setImagePins] = useState<ImagePinData[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newNoteContent, setNewNoteContent] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Filter notes and images based on search query
  const filteredNotes = useMemo(() => {
    if (!searchQuery.trim()) return notes;
    const query = searchQuery.toLowerCase();
    return notes.filter(note => 
      note.content.toLowerCase().includes(query) ||
      note.comments.some(comment => comment.text.toLowerCase().includes(query))
    );
  }, [notes, searchQuery]);

  const filteredImagePins = useMemo(() => {
    if (!searchQuery.trim()) return imagePins;
    const query = searchQuery.toLowerCase();
    return imagePins.filter(pin => 
      pin.comments.some(comment => comment.text.toLowerCase().includes(query))
    );
  }, [imagePins, searchQuery]);

  const moveNote = (id: string, x: number, y: number) => {
    setNotes((prevNotes) =>
      prevNotes.map((note) =>
        note.id === id ? { ...note, x, y } : note
      )
    );
  };

  const deleteNote = (id: string) => {
    setNotes((prevNotes) => prevNotes.filter((note) => note.id !== id));
  };

  const editNote = (id: string, content: string) => {
    setNotes((prevNotes) =>
      prevNotes.map((note) =>
        note.id === id ? { ...note, content } : note
      )
    );
  };

  const addNote = () => {
    if (newNoteContent.trim()) {
      const newNote: Note = {
        id: Date.now().toString(),
        content: newNoteContent.trim(),
        x: 100 + Math.random() * 200,
        y: 100 + Math.random() * 200,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        comments: [],
      };
      setNotes((prevNotes) => [...prevNotes, newNote]);
      setNewNoteContent('');
      setIsDialogOpen(false);
    }
  };

  const addComment = (noteId: string, text: string) => {
    setNotes((prevNotes) =>
      prevNotes.map((note) =>
        note.id === noteId
          ? {
              ...note,
              comments: [
                ...note.comments,
                {
                  id: Date.now().toString(),
                  text,
                  timestamp: new Date(),
                },
              ],
            }
          : note
      )
    );
  };

  const deleteComment = (noteId: string, commentId: string) => {
    setNotes((prevNotes) =>
      prevNotes.map((note) =>
        note.id === noteId
          ? {
              ...note,
              comments: note.comments.filter((c) => c.id !== commentId),
            }
          : note
      )
    );
  };

  // Image pin handlers
  const moveImagePin = (id: string, x: number, y: number) => {
    setImagePins((prevPins) =>
      prevPins.map((pin) =>
        pin.id === id ? { ...pin, x, y } : pin
      )
    );
  };

  const deleteImagePin = (id: string) => {
    setImagePins((prevPins) => prevPins.filter((pin) => pin.id !== id));
  };

  const addImageFromUrl = () => {
    if (imageUrl.trim()) {
      const newPin: ImagePinData = {
        id: Date.now().toString(),
        imageUrl: imageUrl.trim(),
        x: 150 + Math.random() * 200,
        y: 150 + Math.random() * 200,
        width: 280,
        height: 280,
        comments: [],
      };
      setImagePins((prevPins) => [...prevPins, newPin]);
      setImageUrl('');
      setIsDialogOpen(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const dataUrl = event.target?.result as string;
        const newPin: ImagePinData = {
          id: Date.now().toString(),
          imageUrl: dataUrl,
          x: 150 + Math.random() * 200,
          y: 150 + Math.random() * 200,
          width: 280,
          height: 280,
          comments: [],
        };
        setImagePins((prevPins) => [...prevPins, newPin]);
        setIsDialogOpen(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const resizeImagePin = (id: string, width: number, height: number) => {
    setImagePins((prevPins) =>
      prevPins.map((pin) =>
        pin.id === id ? { ...pin, width, height } : pin
      )
    );
  };

  const addImageComment = (pinId: string, text: string) => {
    setImagePins((prevPins) =>
      prevPins.map((pin) =>
        pin.id === pinId
          ? {
              ...pin,
              comments: [
                ...pin.comments,
                {
                  id: Date.now().toString(),
                  text,
                  timestamp: new Date(),
                },
              ],
            }
          : pin
      )
    );
  };

  const deleteImageComment = (pinId: string, commentId: string) => {
    setImagePins((prevPins) =>
      prevPins.map((pin) =>
        pin.id === pinId
          ? {
              ...pin,
              comments: pin.comments.filter((c) => c.id !== commentId),
            }
          : pin
      )
    );
  };

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="h-screen w-screen overflow-hidden bg-gradient-to-br from-slate-50 to-slate-100">
        {/* Fixed header */}
        <div className="fixed top-0 left-0 right-0 z-10 bg-white/80 backdrop-blur-sm border-b border-slate-200 px-6 py-4 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <div className="flex-shrink-0">
              <h1 className="text-2xl font-bold text-slate-800">Pin Board</h1>
              <p className="text-sm text-slate-600">Drag notes and images around, leave comments</p>
            </div>

            {/* Search bar */}
            <div className="flex-1 max-w-md relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search notes and comments..."
                className="pl-9 pr-9"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2 flex-shrink-0">
                  <Plus className="w-4 h-4" />
                  Add Item
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add to Board</DialogTitle>
                </DialogHeader>
                <Tabs defaultValue="note" className="pt-4">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="note">Note</TabsTrigger>
                    <TabsTrigger value="image">Image</TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="note" className="space-y-4">
                    <Textarea
                      value={newNoteContent}
                      onChange={(e) => setNewNoteContent(e.target.value)}
                      placeholder="What's on your mind?"
                      className="min-h-32"
                      autoFocus
                    />
                    <Button onClick={addNote} className="w-full" disabled={!newNoteContent.trim()}>
                      Create Note
                    </Button>
                  </TabsContent>
                  
                  <TabsContent value="image" className="space-y-4">
                    <div className="space-y-3">
                      <div>
                        <label className="text-sm font-medium mb-2 block">Upload Image</label>
                        <Input
                          ref={fileInputRef}
                          type="file"
                          accept="image/*"
                          onChange={handleFileUpload}
                          className="cursor-pointer"
                        />
                      </div>
                      
                      <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                          <span className="w-full border-t" />
                        </div>
                        <div className="relative flex justify-center text-xs uppercase">
                          <span className="bg-white px-2 text-slate-500">Or</span>
                        </div>
                      </div>
                      
                      <div>
                        <label className="text-sm font-medium mb-2 block">Image URL</label>
                        <Input
                          value={imageUrl}
                          onChange={(e) => setImageUrl(e.target.value)}
                          placeholder="https://example.com/image.jpg"
                          className="mb-3"
                        />
                        <Button onClick={addImageFromUrl} className="w-full" disabled={!imageUrl.trim()}>
                          <ImageIcon className="w-4 h-4 mr-2" />
                          Add Image
                        </Button>
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>
              </DialogContent>
            </Dialog>
          </div>

          {/* Search results indicator */}
          {searchQuery && (
            <div className="mt-2 text-sm text-slate-600">
              Found {filteredNotes.length} note{filteredNotes.length !== 1 ? 's' : ''} and {filteredImagePins.length} image{filteredImagePins.length !== 1 ? 's' : ''}
            </div>
          )}
        </div>

        {/* Scrollable board */}
        <div className="h-full w-full overflow-auto pt-24">
          <div
            className="relative bg-white/50"
            style={{
              width: '4000px',
              height: '3000px',
              backgroundImage: `
                linear-gradient(rgba(148, 163, 184, 0.05) 1px, transparent 1px),
                linear-gradient(90deg, rgba(148, 163, 184, 0.05) 1px, transparent 1px)
              `,
              backgroundSize: '40px 40px',
            }}
          >
            {filteredNotes.map((note) => (
              <PostItNote
                key={note.id}
                note={note}
                onMove={moveNote}
                onDelete={deleteNote}
                onEdit={editNote}
                onAddComment={addComment}
                onDeleteComment={deleteComment}
              />
            ))}

            {filteredImagePins.map((pin) => (
              <ImagePin
                key={pin.id}
                pin={pin}
                onMove={moveImagePin}
                onDelete={deleteImagePin}
                onResize={resizeImagePin}
                onAddComment={addImageComment}
                onDeleteComment={deleteImageComment}
              />
            ))}

            {notes.length === 0 && imagePins.length === 0 && (
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center">
                <p className="text-slate-400 mb-4">No items yet. Click "Add Item" to get started!</p>
              </div>
            )}

            {searchQuery && filteredNotes.length === 0 && filteredImagePins.length === 0 && (notes.length > 0 || imagePins.length > 0) && (
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center">
                <p className="text-slate-400 mb-2">No results found for "{searchQuery}"</p>
                <Button variant="outline" onClick={() => setSearchQuery('')}>
                  Clear search
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </DndProvider>
  );
}

export default App;
