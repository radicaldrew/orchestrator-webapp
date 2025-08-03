import React, { useState } from 'react';
import { Send, User, Bot, Paperclip, Image } from 'lucide-react';

interface Message {
  id: string;
  type: 'user' | 'system';
  content: string;
  timestamp: Date;
}

interface ChatPanelProps {
  onSendMessage?: () => void;
}

const ChatPanel: React.FC<ChatPanelProps> = ({ onSendMessage }) => {
  const [messages] = useState<Message[]>([
    {
      id: '1',
      type: 'user',
      content: 'Research current trends in AI compliance',
      timestamp: new Date(Date.now() - 5 * 60000),
    },
    {
      id: '2',
      type: 'system',
      content: 'Translate the summary into French',
      timestamp: new Date(Date.now() - 3 * 60000),
    },
    {
      id: '3',
      type: 'system',
      content: 'Waiting on Agent 3: Summary Generation',
      timestamp: new Date(Date.now() - 1 * 60000),
    },
  ]);

  const [inputValue, setInputValue] = useState('');

  const handleSend = () => {
    if (inputValue.trim()) {
      onSendMessage?.();
      setInputValue('');
    }
  };

  return (
    <div className="h-full flex flex-col bg-gray-950/80 backdrop-blur-xl border-r border-gray-800/50">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex items-start space-x-3 ${
              message.type === 'user' ? 'justify-start' : 'justify-start'
            }`}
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
                  {message.type === 'user' ? 'User' : 'System'}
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
            placeholder="Send a message..."
            rows={3}
            className="w-full bg-gray-900/80 backdrop-blur-sm border border-gray-800/50 rounded-xl px-4 py-3 pr-20 pb-12 text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all duration-200 font-medium resize-none"
            onKeyPress={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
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
  );
};

export default ChatPanel;