import React, { useState, useEffect, useRef } from 'react';
import { Send, Home, DollarSign, Bed, Bath, MapPin, X, ChevronRight } from 'lucide-react';

const PropertyMatchingAssistant = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [userProfile, setUserProfile] = useState(null);
  const [matchedProperties, setMatchedProperties] = useState([]);
  const [conversationStage, setConversationStage] = useState('greeting');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  // Sample property database
  const propertyDatabase = [
    {
      id: 1,
      address: "123 Maple Street",
      city: "Downtown",
      price: 450000,
      bedrooms: 3,
      bathrooms: 2,
      sqft: 1800,
      type: "Single Family",
      features: ["quiet street", "near schools", "walkable", "modern kitchen"],
      image: "https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=400&h=300&fit=crop"
    },
    {
      id: 2,
      address: "456 Oak Avenue",
      city: "Suburban Heights",
      price: 385000,
      bedrooms: 4,
      bathrooms: 2.5,
      sqft: 2200,
      type: "Single Family",
      features: ["large yard", "quiet neighborhood", "near parks", "updated"],
      image: "https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=400&h=300&fit=crop"
    },
    {
      id: 3,
      address: "789 Pine Boulevard",
      city: "City Center",
      price: 525000,
      bedrooms: 2,
      bathrooms: 2,
      sqft: 1400,
      type: "Condo",
      features: ["downtown", "walkable", "coffee shops nearby", "modern", "rooftop deck"],
      image: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=400&h=300&fit=crop"
    },
    {
      id: 4,
      address: "321 Birch Lane",
      city: "Lakeside",
      price: 680000,
      bedrooms: 4,
      bathrooms: 3,
      sqft: 2800,
      type: "Single Family",
      features: ["waterfront", "large lot", "quiet", "luxury finishes"],
      image: "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=400&h=300&fit=crop"
    },
    {
      id: 5,
      address: "555 Elm Court",
      city: "Family District",
      price: 420000,
      bedrooms: 3,
      bathrooms: 2,
      sqft: 1900,
      type: "Single Family",
      features: ["excellent schools", "playground nearby", "quiet street", "family-friendly"],
      image: "https://images.unsplash.com/photo-1583608205776-bfd35f0d9f83?w=400&h=300&fit=crop"
    }
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    // Initial greeting
    setMessages([{
      type: 'bot',
      content: "Hello! I'm your property matching assistant. I'll help you find the perfect home based on your preferences. Let's start with a few questions. What's your budget range?"
    }]);
  }, []);

  const matchProperties = (profile) => {
    let scored = propertyDatabase.map(property => {
      let score = 0;
      
      // Price matching
      if (property.price <= profile.maxBudget && property.price >= (profile.maxBudget * 0.7)) {
        score += 30;
      }
      
      // Bedroom matching
      if (property.bedrooms >= profile.minBedrooms) {
        score += 25;
      }
      
      // Feature matching
      if (profile.preferences) {
        const prefLower = profile.preferences.toLowerCase();
        property.features.forEach(feature => {
          if (prefLower.includes(feature) || feature.includes(prefLower.split(' ')[0])) {
            score += 15;
          }
        });
      }
      
      return { ...property, score };
    });

    return scored.filter(p => p.score > 20).sort((a, b) => b.score - a.score).slice(0, 3);
  };

  const processUserInput = async (userInput) => {
    setIsLoading(true);
    
    // Add user message
    setMessages(prev => [...prev, { type: 'user', content: userInput }]);

    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 800));

    let botResponse = '';
    let newStage = conversationStage;
    let newProfile = { ...userProfile };

    if (conversationStage === 'greeting') {
      // Extract budget
      const budgetMatch = userInput.match(/(\d+)[k\s]/i);
      if (budgetMatch) {
        newProfile.maxBudget = parseInt(budgetMatch[1]) * 1000;
        botResponse = "Great! How many bedrooms are you looking for?";
        newStage = 'bedrooms';
      } else {
        botResponse = "I'd love to help! Could you share your budget? For example, '500k' or '500,000'.";
      }
    } else if (conversationStage === 'bedrooms') {
      const bedroomMatch = userInput.match(/(\d+)/);
      if (bedroomMatch) {
        newProfile.minBedrooms = parseInt(bedroomMatch[1]);
        botResponse = "Perfect! Tell me about your ideal neighborhood or lifestyle. What's important to you? (For example: quiet area, walkable to shops, good schools, etc.)";
        newStage = 'preferences';
      } else {
        botResponse = "How many bedrooms would you like? Just give me a number.";
      }
    } else if (conversationStage === 'preferences') {
      newProfile.preferences = userInput;
      const matches = matchProperties(newProfile);
      setMatchedProperties(matches);
      
      botResponse = `Excellent! Based on your preferences, I found ${matches.length} properties that match what you're looking for. Take a look below!`;
      newStage = 'complete';
    } else if (conversationStage === 'complete') {
      botResponse = "I can help you refine your search! What would you like to adjust? Your budget, number of bedrooms, or neighborhood preferences?";
    }

    setUserProfile(newProfile);
    setConversationStage(newStage);
    setMessages(prev => [...prev, { type: 'bot', content: botResponse }]);
    setIsLoading(false);
  };

  const handleSend = () => {
    if (input.trim()) {
      processUserInput(input);
      setInput('');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSend();
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Header */}
      <div className="border-b border-black/10 bg-white">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Home className="w-6 h-6" />
            <div>
              <h1 className="text-xl font-light tracking-tight">Property Matcher</h1>
              <p className="text-xs text-gray-600">Powered by AI</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 max-w-6xl w-full mx-auto flex flex-col">
        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-6 py-8">
          <div className="space-y-4 max-w-3xl">
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-lg px-5 py-3 rounded-lg ${
                  msg.type === 'user' 
                    ? 'bg-black text-white' 
                    : 'bg-gray-100 text-black'
                }`}>
                  <p className="text-sm leading-relaxed">{msg.content}</p>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-gray-100 px-5 py-3 rounded-lg">
                  <div className="flex gap-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Property Results */}
          {matchedProperties.length > 0 && (
            <div className="mt-8 max-w-3xl">
              <h2 className="text-lg font-light mb-4 border-b border-black pb-2">Your Matches</h2>
              <div className="space-y-4">
                {matchedProperties.map(property => (
                  <div key={property.id} className="border border-black/10 hover:border-black/30 transition-all group cursor-pointer">
                    <div className="flex flex-col sm:flex-row">
                      <div className="sm:w-48 h-48 bg-gray-100 overflow-hidden">
                        <img src={property.image} alt={property.address} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                      </div>
                      <div className="flex-1 p-5">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h3 className="font-light text-lg">{property.address}</h3>
                            <p className="text-sm text-gray-600 flex items-center gap-1">
                              <MapPin className="w-3 h-3" />
                              {property.city}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-xl font-light">${(property.price / 1000).toFixed(0)}k</p>
                          </div>
                        </div>
                        <div className="flex gap-4 text-sm text-gray-600 mb-3">
                          <span className="flex items-center gap-1">
                            <Bed className="w-4 h-4" />
                            {property.bedrooms} bed
                          </span>
                          <span className="flex items-center gap-1">
                            <Bath className="w-4 h-4" />
                            {property.bathrooms} bath
                          </span>
                          <span>{property.sqft} sqft</span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {property.features.slice(0, 3).map((feature, idx) => (
                            <span key={idx} className="text-xs px-2 py-1 bg-gray-100 text-gray-700">
                              {feature}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="border-t border-black/10 bg-white">
          <div className="max-w-3xl mx-auto px-6 py-4">
            <div className="flex gap-3">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Type your message..."
                className="flex-1 px-4 py-3 border border-black/20 focus:border-black outline-none text-sm"
                disabled={isLoading}
              />
              <button
                onClick={handleSend}
                disabled={isLoading || !input.trim()}
                className="px-6 py-3 bg-black text-white hover:bg-gray-800 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PropertyMatchingAssistant;