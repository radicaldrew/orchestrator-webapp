import React from 'react';
import { Brain, Loader2, MessageCircle, Bot, Clock } from 'lucide-react';

interface AgentCardProps {
  name: string;
  description: string;
  tags: string[];
  status: 'offline' | 'online' | 'busy' | 'working';
  statusText?: string;
  onChatClick: () => void;
  agentConfig?: {
    id: string;
    model_identifier: string;
    system_prompt?: string;
    temperature?: number;
    max_tokens?: number;
    mode?: string;
  };
  email?: string;
  lastActive?: string;
}

const AgentCard: React.FC<AgentCardProps> = ({
  name,
  description,
  tags,
  status,
  statusText,
  onChatClick,
  agentConfig,
  email,
  lastActive,
}) => {
  const getStatusColor = () => {
    switch (status) {
      case 'online': return 'border-green-500/40 shadow-green-500/20';
      case 'working': return 'border-blue-500/40 shadow-blue-500/20';
      case 'busy': return 'border-yellow-500/40 shadow-yellow-500/20';
      default: return 'border-gray-800/40 opacity-70';
    }
  };

  const getStatusIndicator = () => {
    switch (status) {
      case 'online': return 'bg-green-400';
      case 'working': return 'bg-blue-400 animate-pulse';
      case 'busy': return 'bg-yellow-400';
      default: return 'bg-gray-400';
    }
  };

  const formatLastActive = (timestamp?: string) => {
    if (!timestamp) return 'Never';
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffMins < 1440) return `${Math.floor(diffMins / 60)}h ago`;
    return `${Math.floor(diffMins / 1440)}d ago`;
  };
  return (
    <div
      className={`group relative p-6 rounded-2xl backdrop-blur-xl border transition-all duration-300 cursor-pointer
        bg-gradient-to-br from-gray-900/90 to-black/90 ${getStatusColor()}
        hover:scale-105 hover:shadow-2xl hover:shadow-blue-500/20 hover:border-blue-500/50
      `}
    >
      {/* Glow effect for active agents */}
      {status === 'online' && (
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-green-500/10 to-blue-500/10 animate-pulse" />
      )}

      {/* Working Agent Spinning Overlay */}
      {status === 'working' && (
        <div className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none">
          <Loader2 className="w-24 h-24 text-blue-400 opacity-40 animate-spin" />
        </div>
      )}

      {/* Content */}
      <div className="relative z-10">
        {/* Header: Icon, Status, and Chat Button */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="relative">
              <div className="p-3 rounded-xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 border border-blue-500/20">
                <Bot className="w-6 h-6 text-blue-400" />
              </div>
              {/* Status indicator */}
              <div className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-gray-900 ${getStatusIndicator()}`} />
            </div>
            
            {/* Agent info */}
            <div>
              <div className="flex items-center space-x-2">
                <span className={`text-xs px-2 py-1 rounded-full font-semibold tracking-wide capitalize ${
                  status === 'online' 
                    ? 'text-green-300 bg-green-500/20'
                    : status === 'working'
                    ? 'text-blue-300 bg-blue-500/20'
                    : status === 'busy'
                    ? 'text-yellow-300 bg-yellow-500/20'
                    : 'text-gray-400 bg-gray-500/20'
                }`}>
                  {status}
                </span>
                {agentConfig?.mode && (
                  <span className="text-xs px-2 py-1 rounded-full bg-purple-500/20 text-purple-300 font-semibold">
                    {agentConfig.mode}
                  </span>
                )}
              </div>
              {status === 'offline' && (
                <div className="flex items-center space-x-1 mt-1">
                  <Clock className="w-3 h-3 text-gray-500" />
                  <span className="text-xs text-gray-500">{formatLastActive(lastActive)}</span>
                </div>
              )}
            </div>
          </div>
          
          <button
            onClick={onChatClick}
            className="p-2 text-gray-400 hover:text-blue-400 transition-colors duration-200 rounded-lg hover:bg-blue-500/20 border border-transparent hover:border-blue-500/30"
            title={`Chat with ${name}`}
          >
            <MessageCircle className="w-4 h-4" />
          </button>
        </div>

        {/* Name and Model */}
        <div className="mb-3">
          <h3 className="text-lg font-bold text-gray-100 mb-1 group-hover:text-blue-300 transition-colors duration-200 tracking-tight">
            {name}
          </h3>
          {agentConfig?.model_identifier && (
            <p className="text-xs text-gray-500 font-mono">
              {agentConfig.model_identifier}
            </p>
          )}
        </div>

        {/* Description */}
        <p className="text-sm text-gray-400 leading-relaxed mb-4 font-medium line-clamp-2">
          {description}
        </p>

        {/* Status Text */}
        {statusText && (
          <div className="mb-4">
            <span className={`text-xs px-3 py-1 rounded-full border font-semibold tracking-wide ${
              status === 'online' 
                ? 'text-green-300 bg-green-500/20 border-green-500/30'
                : status === 'working'
                ? 'text-blue-300 bg-blue-500/20 border-blue-500/30'
                : status === 'busy'
                ? 'text-yellow-300 bg-yellow-500/20 border-yellow-500/30'
                : 'text-gray-400 bg-gray-500/20 border-gray-500/30'
            }`}>
              {statusText}
            </span>
          </div>
        )}

        {/* Tags */}
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {tags.slice(0, 4).map((tag, index) => (
              <span
                key={index}
                className="text-xs px-3 py-1 rounded-full bg-gradient-to-r from-purple-500/20 to-blue-500/20 text-purple-300 border border-purple-500/30 group-hover:from-purple-500/30 group-hover:to-blue-500/30 transition-all duration-200 font-semibold tracking-wide"
              >
                {tag}
              </span>
            ))}
            {tags.length > 4 && (
              <span className="text-xs px-3 py-1 rounded-full bg-gray-500/20 text-gray-400 border border-gray-500/30 font-semibold">
                +{tags.length - 4}
              </span>
            )}
          </div>
        )}

        {/* Agent configuration details (expandable on hover) */}
        {agentConfig && (
          <div className="mt-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            <div className="text-xs text-gray-500 space-y-1">
              {agentConfig.temperature !== undefined && (
                <div>Temperature: {agentConfig.temperature}</div>
              )}
              {agentConfig.max_tokens !== undefined && (
                <div>Max Tokens: {agentConfig.max_tokens}</div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Hover glow effect */}
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-blue-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
    </div>
  );
};

export default AgentCard;