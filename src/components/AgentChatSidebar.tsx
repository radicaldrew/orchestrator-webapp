import React, { useState } from 'react';
import { X, Send, User, Bot, Paperclip, Image } from 'lucide-react';

interface Message {
  id: string;
  type: 'user' | 'agent';
  content: string;
  timestamp: Date;
}

interface AgentChatSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  agentName: string;
  onSendMessage?: () => void;
}

const AgentChatSidebar: React.FC<AgentChatSidebarProps> = ({
  isOpen,
  onClose,
  agentName,
  onSendMessage,
}) => {
  const [messages] = useState<Message[]>([
    {
      id: '1',
      type: 'user',
      content: `Hello ${agentName}, can you help me with a task?`,
      timestamp: new Date(Date.now() - 5 * 60000),
    },
    {
      id: '2',
      type: 'agent',
      content: 'Hello! I\'m ready to assist you. What would you like me to help you with?',
      timestamp: new Date(Date.now() - 3 * 60000),
    },
  ]);

  const [inputValue, setInputValue] = useState('');

  const handleSend = () => {
    if (inputValue.trim()) {
      // Handle sending message
      setInputValue('');
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
        onClick={onClose}
      />
      
      {/* Sidebar */}
      <div className="fixed right-0 top-0 h-full w-96 bg-black/90 backdrop-blur-xl border-l border-gray-800/50 z-50 flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-gray-800/50 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-100 tracking-tight">
              Chat with {agentName}
            </h3>
            <p className="text-sm text-gray-400 font-medium">Direct conversation</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-200 transition-colors duration-200 rounded-lg hover:bg-gray-800/50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className="flex items-start space-x-3"
            >
              <div className="flex-shrink-0">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                  {message.type === 'user' ? (
                    <User className="w-4 h-4 text-white" />
                  ) : (
                    <Bot className="w-4 h-4 text-white" />
                  )}
                </div>
              </div>
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-1">
                  <span className="text-sm font-semibold text-gray-200 tracking-wide">
                    {message.type === 'user' ? 'You' : agentName}
                  </span>
                  <span className="text-xs text-gray-500 font-medium">
                    {message.timestamp.toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
                <div className="bg-gray-900/80 backdrop-blur-sm rounded-2xl rounded-tl-sm px-4 py-3 border border-gray-800/40">
                  <p className="text-sm text-gray-100 leading-relaxed font-medium">
                    {message.content}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Input */}
        <div className="p-4 border-t border-gray-800/50">
          <div className="relative">
            <textarea
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={`Message ${agentName}...`}
              rows={3}
              className="w-full bg-gray-900/80 backdrop-blur-sm border border-gray-800/50 rounded-xl px-4 py-3 pr-20 pb-12 text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all duration-200 font-medium resize-none"
              onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
            />
            
            {/* Upload buttons and Send button */}
            <div className="absolute bottom-2 right-2 flex items-center space-x-2">
              <button
                className="p-2 text-gray-500 hover:text-blue-400 transition-colors duration-200 rounded-lg hover:bg-gray-800/50"
                title="Attach file"
              >
                <Paperclip className="w-4 h-4" />
              </button>
              <button
                className="p-2 text-gray-500 hover:text-blue-400 transition-colors duration-200 rounded-lg hover:bg-gray-800/50"
                title="Upload image"
              >
                <Image className="w-4 h-4" />
              </button>
              <button
                onClick={handleSend}
                disabled={!inputValue.trim()}
                className={`p-2 rounded-lg transition-all duration-200 ${
                  inputValue.trim()
                    ? 'text-blue-400 hover:text-blue-300 hover:bg-blue-500/20 bg-blue-500/10'
                    : 'text-gray-600 cursor-not-allowed'
                }`}
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default AgentChatSidebar;