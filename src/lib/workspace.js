import { MessageSquare, FileText, BookOpen, Search, Users, Shield } from 'lucide-react';

export const workspaceTools = [
  { to: '/chat', icon: MessageSquare, title: 'Ask NyaySetu', description: 'Talk through a question and return to your saved conversations.', action: 'Start a conversation' },
  { to: '/upload', icon: FileText, title: 'Understand a document', description: 'Turn a PDF, DOCX, or image into a readable summary of the details.', action: 'Analyze a document' },
  { to: '/cases', icon: BookOpen, title: 'Keep your case notes', description: 'Give important details, dates, and next steps a place of their own.', action: 'Open your notes' },
  { to: '/dictionary', icon: Search, title: 'Find a legal term', description: 'Look up unfamiliar language and search court judgments.', action: 'Explore the dictionary' },
  { to: '/find-lawyer', icon: Users, title: 'Find a lawyer', description: 'Browse the directory by location and area of practice.', action: 'Browse the directory' },
  { to: '/rights', icon: Shield, title: 'Know your rights', description: 'Get familiar with the constitutional rights that matter to you.', action: 'Explore your rights' },
];
