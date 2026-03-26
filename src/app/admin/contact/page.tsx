
import ContactForm from "@/components/admin/ContactForm";
import VisitorMapWrapper from "@/components/admin/VisitorMapWrapper";
import { getPageContent } from "@/app/actions/portfolio";
import ContactMessage from "@/models/ContactMessage";
import mongoose from "mongoose";
// import { getVisitorData } from "@/app/actions/analytics"; // Assuming this path

// Mock function if analytics action not ready
async function getVisitorData() {
    return [];
}

async function getContactMessages() {
  try {
    if (mongoose.connection.readyState !== 1) {
      if (!process.env.MONGODB_URI) {
        throw new Error("MONGODB_URI environment variable is not defined");
      }
      await mongoose.connect(process.env.MONGODB_URI);
    }
    
    const messages = await ContactMessage.find().sort({ timestamp: -1 }).limit(20).lean();
    return messages;
  } catch (error) {
    console.error("Error fetching contact messages:", error);
    return [];
  }
}

export default async function ContactPage() {
  const [content, visitors, contactMessages] = await Promise.all([
    getPageContent(),
    getVisitorData(),
    getContactMessages()
  ]);
  
  const initialContact = content?.contact || {
    email: "", phone: "", linkedin: "", github: "", twitter: "", address: ""
  };
    
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold tracking-tight">Contact & Analytics</h1>
      </div>
      
      <div className="grid gap-6 md:grid-cols-2">
        <ContactForm initialData={initialContact} />
        
        <div className="space-y-4">
             <div className="rounded-xl border bg-card text-card-foreground shadow-sm">
                <div className="flex flex-col space-y-1.5 p-6">
                    <h3 className="font-semibold leading-none tracking-tight">Visitor Map</h3>
                    <p className="text-sm text-muted-foreground">Real-time visitor locations.</p>
                </div>
                <div className="p-6 pt-0 min-h-[400px]">
                    <VisitorMapWrapper visitors={visitors} />
                </div>
             </div>
        </div>
      </div>

      {/* Contact Messages Section */}
      <div className="rounded-xl border bg-card text-card-foreground shadow-sm">
        <div className="flex flex-col space-y-1.5 p-6 border-b">
          <h3 className="font-semibold leading-none tracking-tight">Contact Form Submissions</h3>
          <p className="text-sm text-muted-foreground">Messages from your portfolio contact form.</p>
        </div>
        <div className="p-6">
          {contactMessages && contactMessages.length > 0 ? (
            <div className="space-y-4">
              {contactMessages.map((msg: any, idx: number) => (
                <div key={idx} className="p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-mono text-sm text-muted-foreground">{msg.email}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(msg.timestamp).toLocaleString()}
                      </p>
                    </div>
                    <span className={`px-2 py-1 text-xs rounded ${msg.read ? 'bg-gray-200 text-gray-800' : 'bg-blue-200 text-blue-800'}`}>
                      {msg.read ? 'Read' : 'New'}
                    </span>
                  </div>
                  <p className="text-sm text-foreground whitespace-pre-wrap break-words">{msg.message}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-center py-12 text-muted-foreground">
              <p>No contact messages yet</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

