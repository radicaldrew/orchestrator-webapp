import React from 'react';
import AgentCard from './AgentCard';
import AgentChatSidebar from './AgentChatSidebar';
import { useState } from 'react';

interface Agent {
  id: string;
  name: string;
  description: string;
  tags: string[];
  status: 'inactive' | 'active' | 'working';
  statusText?: string;
}

interface AgentGridProps {
  demoTrigger?: number;
}

const AgentGrid: React.FC<AgentGridProps> = ({ demoTrigger }) => {
  const [agents, setAgents] = useState<Agent[]>([
    {
      id: '1',
      name: 'Agent 1',
      description: 'Analyzes regulations and guidelines',
      tags: ['Analysis', 'Compliance', 'Legal'],
      status: 'inactive',
    },
    {
      id: '2',
      name: 'TranslatorBot',
      description: 'Translates content into multiple languages',
      tags: ['Translation', 'Language', 'Content'],
      status: 'inactive',
    },
    {
      id: '3',
      name: 'Agent 3',
      description: 'Generates concise text summaries',
      tags: ['Summarization', 'Text', 'Processing'],
      status: 'inactive',
    },
    {
      id: '4',
      name: 'SummaryBot',
      description: 'Generates concise text summaries',
      tags: ['Summarization', 'Analysis', 'Text'],
      status: 'inactive',
    },
    {
      id: '5',
      name: 'ResearchBot',
      description: 'Finds relevant information on a topic',
      tags: ['Research', 'Data', 'Analysis'],
      status: 'inactive',
    },
    {
      id: '6',
      name: 'TestingBot',
      description: 'Conducts automated QA tests',
      tags: ['Process', 'Analyze', 'Testing'],
      status: 'inactive',
    },
  ]);

  const [chatSidebar, setChatSidebar] = useState<{
    isOpen: boolean;
    agentName: string;
  }>({
    isOpen: false,
    agentName: '',
  });


  const handleChatClick = (agentName: string) => {
    setChatSidebar({
      isOpen: true,
      agentName,
    });
  };

  const handleCloseChatSidebar = () => {
    setChatSidebar({
      isOpen: false,
      agentName: '',
    });
  };

  // Demo function to simulate orchestrator choosing and working agents
  const simulateOrchestration = () => {
    // Step 1: Activate agents 1, 3, 4 (chosen for task)
    setAgents(prev => prev.map(agent => 
      ['1', '3', '4'].includes(agent.id) 
        ? { ...agent, status: 'active' as const, statusText: 'Chosen for task' }
        : agent
    ));

    // Step 2: After 1 second, set Agent 1 to working
    setTimeout(() => {
      setAgents(prev => prev.map(agent => 
        agent.id === '1' 
          ? { ...agent, status: 'working' as const, statusText: 'Processing...' }
          : agent
      ));
    }, 1000);

    // Step 3: After 3 seconds, Agent 1 back to active, Agent 3 starts working
    setTimeout(() => {
      setAgents(prev => prev.map(agent => 
        agent.id === '1' 
          ? { ...agent, status: 'active' as const, statusText: 'Chosen for task' }
          : agent.id === '3'
          ? { ...agent, status: 'working' as const, statusText: 'Generating summary...' }
          : agent
      ));
    }, 3000);

    // Step 4: After 5 seconds, Agent 3 back to active, Agent 4 starts working
    setTimeout(() => {
      setAgents(prev => prev.map(agent => 
        agent.id === '3' 
          ? { ...agent, status: 'active' as const, statusText: 'Chosen for task' }
          : agent.id === '4'
          ? { ...agent, status: 'working' as const, statusText: 'Analyzing data...' }
          : agent
      ));
    }, 5000);

    // Step 5: After 7 seconds, Agent 4 back to active
    setTimeout(() => {
      setAgents(prev => prev.map(agent => 
        agent.id === '4' 
          ? { ...agent, status: 'active' as const, statusText: 'Chosen for task' }
          : agent
      ));
    }, 7000);

    // Step 6: After 8 seconds, reset all to inactive
    setTimeout(() => {
      setAgents(prev => prev.map(agent => ({
        ...agent,
        status: 'inactive' as const,
        statusText: undefined
      })));
    }, 8000);
  };

  // Trigger demo when demoTrigger prop changes
  React.useEffect(() => {
    if (demoTrigger && demoTrigger > 0) {
      simulateOrchestration();
    }
  }, [demoTrigger]);

  return (
    <>
      <div className="h-full overflow-y-auto">
      <div className="p-6">
        {/* Agent Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {agents.map((agent) => (
            <AgentCard
              key={agent.id}
              name={agent.name}
              description={agent.description}
              tags={agent.tags}
              status={agent.status}
              statusText={agent.statusText}
              onChatClick={() => handleChatClick(agent.name)}
            />
          ))}
        </div>
      </div>
      </div>

      {/* Agent Chat Sidebar */}
      <AgentChatSidebar
        isOpen={chatSidebar.isOpen}
        onClose={handleCloseChatSidebar}
        agentName={chatSidebar.agentName}
      />
    </>
  );
};

export default AgentGrid;