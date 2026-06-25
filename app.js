import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  Dimensions,
  Alert,
  ActivityIndicator,
  Vibration,
  Platform,
} from 'react-native';
import { Audio } from 'expo-av';
import * as Speech from 'expo-tts';

const { width, height } = Dimensions.get('window');

export default function JARVISMobileApp() {
  const [language, setLanguage] = useState('en');
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentText, setCurrentText] = useState('');
  const [messages, setMessages] = useState([
    { type: 'assistant', text: 'Good day, sir. JARVIS at your service. How may I assist you today?', timestamp: new Date() }
  ]);
  const [activeTab, setActiveTab] = useState('chat');
  const [notifications, setNotifications] = useState([]);
  const [mobileData] = useState({
    messages: [
      { id: 1, from: 'Mom', text: 'Beta, khana kha liya?', time: '2:30 PM', unread: true, company: 'Personal' },
      { id: 2, from: 'Amazon', text: 'Your order has been delivered', time: '1:45 PM', unread: true, company: 'Amazon' },
      { id: 3, from: 'Rahul', text: 'Meeting at 3 PM', time: '12:00 PM', unread: false, company: 'Personal' }
    ],
    calls: [
      { id: 1, from: 'Dad', duration: '5 min', time: '3:45 PM', type: 'incoming', company: 'Personal' },
      { id: 2, from: 'Office', duration: '12 min', time: '2:10 PM', type: 'incoming', company: 'Office' }
    ],
    emails: [
      { id: 1, from: 'noreply@linkedin.com', subject: 'New job for you', time: '4:00 PM', unread: true },
      { id: 2, from: 'support@github.com', subject: 'Repo updated', time: '3:15 PM', unread: true }
    ]
  });

  const recognitionRef = useRef(null);
  const speechRef = useRef(null);

  const translations = {
    en: {
      listening: 'Listening...',
      processing: 'Processing...',
      command: 'What would you like?',
      assistant: 'Assistant',
      messages: 'Messages',
      calls: 'Calls',
      emails: 'Emails',
      voiceMode: 'Voice Mode',
      startVoice: 'Start Voice',
      stopVoice: 'Stop Listening',
      quickCommands: 'Quick Commands',
      openMessages: 'Open Messages',
      openCalls: 'Open Calls',
      openEmails: 'Open Emails',
      changeLanguage: 'Change Language to Hindi',
      newMessage: 'New message from',
      unread: 'Unread'
    },
    hi: {
      listening: 'सुन रहे हैं...',
      processing: 'Processing कर रहे हैं...',
      command: 'आप क्या चाहते हैं?',
      assistant: 'सहायक',
      messages: 'संदेश',
      calls: 'कॉल',
      emails: 'ईमेल',
      voiceMode: 'Voice मोड',
      startVoice: 'शुरू करें',
      stopVoice: 'बंद करें',
      quickCommands: 'जल्दी कमांड',
      openMessages: 'संदेश खोलो',
      openCalls: 'कॉल खोलो',
      openEmails: 'ईमेल खोलो',
      changeLanguage: 'English बदलो',
      newMessage: 'नया संदेश',
      unread: 'अपढ़'
    }
  };

  const t = (key) => translations[language][key] || key;

  // Initialize speech
  useEffect(() => {
    initializeSpeech();
    return () => {
      if (speechRef.current) {
        Speech.stop();
      }
    };
  }, [language]);

  const initializeSpeech = async () => {
    try {
      await Speech.setDefaultLanguage(language === 'hi' ? 'hi-IN' : 'en-US');
      await Speech.setDefaultRate(0.9);
    } catch (e) {
      console.log('Speech init error:', e);
    }
  };

  const speak = async (text) => {
    try {
      await Speech.stop();
      await Speech.speak(text, {
        language: language === 'hi' ? 'hi-IN' : 'en-US',
        rate: 0.9,
        pitch: 1.0,
      });
    } catch (e) {
      console.log('Speech error:', e);
    }
  };

  const handleVoiceCommand = async (command) => {
    Vibration.vibrate(50);
    const lowerCommand = command.toLowerCase();
    
    addMessage(command, 'user');
    setIsProcessing(true);

    // Check commands
    if (lowerCommand.includes('message') || lowerCommand.includes('संदेश')) {
      setActiveTab('messages');
      const msg = language === 'hi' ? 'संदेश खोल रहे हैं' : 'Opening messages';
      speak(msg);
      addMessage(msg, 'assistant');
    } else if (lowerCommand.includes('call') || lowerCommand.includes('कॉल')) {
      setActiveTab('calls');
      const msg = language === 'hi' ? 'कॉल हिस्ट्री खोल रहे हैं' : 'Opening calls';
      speak(msg);
      addMessage(msg, 'assistant');
    } else if (lowerCommand.includes('email') || lowerCommand.includes('ईमेल')) {
      setActiveTab('emails');
      const msg = language === 'hi' ? 'ईमेल खोल रहे हैं' : 'Opening emails';
      speak(msg);
      addMessage(msg, 'assistant');
    } else if (lowerCommand.includes('hindi') || lowerCommand.includes('english')) {
      setLanguage(language === 'hi' ? 'en' : 'hi');
      const msg = language === 'hi' ? 'Language changed to English' : 'भाषा हिंदी पर बदली';
      speak(msg);
      addMessage(msg, 'assistant');
    } else {
      // General Q&A
      const response = generateResponse(command);
      speak(response);
      addMessage(response, 'assistant');
    }

    setIsProcessing(false);
  };

  const generateResponse = (query) => {
    const lowerQuery = query.toLowerCase();
    
    if (lowerQuery.includes('weather')) {
      return language === 'hi'
        ? 'आपके शहर में 28 डिग्री है, मौसम साफ है।'
        : 'Current weather is 82 degrees, clear skies.';
    } else if (lowerQuery.includes('time')) {
      const time = new Date().toLocaleTimeString();
      return language === 'hi'
        ? `अभी का समय ${time} है।`
        : `Current time is ${time}.`;
    } else if (lowerQuery.includes('news')) {
      return language === 'hi'
        ? 'आज की top news: Technology, Economy, Sports सब में updates हैं।'
        : 'Today\'s top news: Technology updates, economic news, sports updates.';
    } else {
      return language === 'hi'
        ? `आपके सवाल "${query}" के बारे में: यह महत्वपूर्ण है। कृपया और जानकारी दें।`
        : `Regarding "${query}": I found relevant information. Ask me more details.`;
    }
  };

  const addMessage = (text, type) => {
    setMessages(prev => [...prev, { text, type, timestamp: new Date() }]);
  };

  const startListening = async () => {
    try {
      Vibration.vibrate(100);
      setIsListening(true);
      setCurrentText(t('listening'));
      
      // Simulate listening (in real app, integrate speech-to-text library)
      setTimeout(() => {
        const mockCommands = [
          'What is the weather?',
          'Open messages',
          'Show my emails',
          'Tell me the time'
        ];
        const randomCommand = mockCommands[Math.floor(Math.random() * mockCommands.length)];
        handleVoiceCommand(randomCommand);
        setIsListening(false);
      }, 3000);
    } catch (e) {
      console.log('Error starting listen:', e);
      setIsListening(false);
    }
  };

  // Simulate notification
  useEffect(() => {
    const timer = setTimeout(() => {
      const notif = {
        id: Date.now(),
        text: language === 'hi' ? 'नया संदेश आया है' : 'New message received',
        from: 'Priya'
      };
      setNotifications(prev => [...prev, notif]);
      speak(notif.text);
      Vibration.vibrate([100, 50, 100]);
    }, 5000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContainer} scrollEnabled={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>J.A.R.V.I.S</Text>
          <TouchableOpacity
            onPress={() => setLanguage(language === 'en' ? 'hi' : 'en')}
            style={styles.langButton}
          >
            <Text style={styles.langButtonText}>
              {language === 'en' ? 'हिंदी' : 'EN'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Voice Visualizer */}
        <View style={styles.visualizerContainer}>
          <View style={styles.visualizer}>
            {[1, 2, 3, 4, 5, 6, 7].map((i) => (
              <View
                key={i}
                style={[
                  styles.bar,
                  {
                    height: isListening ? Math.random() * 80 + 20 : 20,
                    opacity: isListening ? 1 : 0.5,
                  }
                ]}
              />
            ))}
          </View>
        </View>

        {/* Status Text */}
        <View style={styles.statusContainer}>
          <Text style={styles.statusTitle}>
            {isProcessing ? t('processing') : isListening ? t('listening') : t('voiceMode')}
          </Text>
          <Text style={styles.statusText} numberOfLines={3}>
            {currentText || t('command')}
          </Text>
        </View>

        {/* Voice Control Button */}
        <TouchableOpacity
          onPress={isListening ? () => setIsListening(false) : startListening}
          style={[styles.voiceButton, isListening && styles.voiceButtonActive]}
        >
          <Text style={styles.voiceButtonText}>
            {isListening ? '🎤 ' + t('stopVoice') : '🎤 ' + t('startVoice')}
          </Text>
        </TouchableOpacity>

        {/* Notifications */}
        {notifications.length > 0 && (
          <View style={styles.notificationBox}>
            {notifications.map((notif) => (
              <View key={notif.id} style={styles.notification}>
                <Text style={styles.notificationText}>
                  📢 {notif.text} {notif.from}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* Tab Navigation */}
        <View style={styles.tabsContainer}>
          {[
            { id: 'chat', label: t('assistant'), icon: '💬' },
            { id: 'messages', label: t('messages'), icon: '✉️' },
            { id: 'calls', label: t('calls'), icon: '☎️' },
            { id: 'emails', label: t('emails'), icon: '📧' }
          ].map(tab => (
            <TouchableOpacity
              key={tab.id}
              onPress={() => setActiveTab(tab.id)}
              style={[styles.tab, activeTab === tab.id && styles.tabActive]}
            >
              <Text style={styles.tabIcon}>{tab.icon}</Text>
              <Text style={styles.tabLabel}>{tab.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Content Area */}
        <View style={styles.contentArea}>
          {activeTab === 'chat' && (
            <ScrollView style={styles.chatContainer}>
              {messages.length === 0 ? (
                <View style={styles.emptyContainer}>
                  <Text style={styles.emptyText}>{t('command')}</Text>
                </View>
              ) : (
                messages.map((msg, idx) => (
                  <View
                    key={idx}
                    style={[
                      styles.messageBubble,
                      msg.type === 'user' ? styles.userBubble : styles.assistantBubble
                    ]}
                  >
                    <Text style={styles.messageText}>{msg.text}</Text>
                  </View>
                ))
              )}
            </ScrollView>
          )}

          {activeTab === 'messages' && (
            <ScrollView style={styles.itemContainer}>
              {mobileData.messages.map((msg) => (
                <TouchableOpacity key={msg.id} style={styles.messageItem}>
                  <Text style={styles.itemTitle}>{msg.from}</Text>
                  <Text style={styles.itemSubtitle}>{msg.text}</Text>
                  <Text style={styles.itemTime}>{msg.time}</Text>
                  {msg.unread && <Text style={styles.unreadBadge}>●</Text>}
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}

          {activeTab === 'calls' && (
            <ScrollView style={styles.itemContainer}>
              {mobileData.calls.map((call) => (
                <TouchableOpacity key={call.id} style={styles.callItem}>
                  <Text style={styles.itemTitle}>{call.from}</Text>
                  <Text style={styles.itemSubtitle}>{call.type === 'incoming' ? '📞 Incoming' : '📞 Outgoing'}</Text>
                  <Text style={styles.itemTime}>{call.duration} • {call.time}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}

          {activeTab === 'emails' && (
            <ScrollView style={styles.itemContainer}>
              {mobileData.emails.map((email) => (
                <TouchableOpacity key={email.id} style={styles.emailItem}>
                  <Text style={styles.itemTitle}>{email.from}</Text>
                  <Text style={styles.itemSubtitle}>{email.subject}</Text>
                  <Text style={styles.itemTime}>{email.time}</Text>
                  {email.unread && <Text style={styles.unreadBadge}>●</Text>}
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}
        </View>

        {/* Quick Commands */}
        <View style={styles.quickCommandsContainer}>
          <Text style={styles.quickCommandsTitle}>{t('quickCommands')}:</Text>
          <View style={styles.commandsGrid}>
            <TouchableOpacity 
              onPress={() => handleVoiceCommand('Open messages')}
              style={styles.commandButton}
            >
              <Text style={styles.commandButtonText}>{t('openMessages')}</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              onPress={() => handleVoiceCommand('Open calls')}
              style={styles.commandButton}
            >
              <Text style={styles.commandButtonText}>{t('openCalls')}</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              onPress={() => handleVoiceCommand('Open emails')}
              style={styles.commandButton}
            >
              <Text style={styles.commandButtonText}>{t('openEmails')}</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              onPress={() => setLanguage(language === 'en' ? 'hi' : 'en')}
              style={styles.commandButton}
            >
              <Text style={styles.commandButtonText}>{t('changeLanguage')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  scrollContainer: {
    paddingBottom: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: 'rgba(15, 23, 42, 0.9)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(34, 211, 238, 0.2)',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#06b6d4',
  },
  langButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: 'rgba(34, 211, 238, 0.2)',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#22d3ee',
  },
  langButtonText: {
    color: '#22d3ee',
    fontSize: 12,
    fontWeight: '600',
  },
  visualizerContainer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  visualizer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 100,
    width: 280,
    gap: 4,
    backgroundColor: 'rgba(30, 41, 59, 0.5)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(34, 211, 238, 0.3)',
  },
  bar: {
    width: 4,
    backgroundColor: '#06b6d4',
    borderRadius: 2,
  },
  statusContainer: {
    paddingHorizontal: 20,
    marginBottom: 20,
    alignItems: 'center',
  },
  statusTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#22d3ee',
    marginBottom: 8,
  },
  statusText: {
    fontSize: 14,
    color: '#cbd5e1',
    textAlign: 'center',
    height: 60,
  },
  voiceButton: {
    marginHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#0ea5e9',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#06b6d4',
  },
  voiceButtonActive: {
    backgroundColor: '#ef4444',
    borderColor: '#fca5a5',
  },
  voiceButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  notificationBox: {
    marginHorizontal: 20,
    marginTop: 15,
    marginBottom: 10,
  },
  notification: {
    backgroundColor: 'rgba(245, 158, 11, 0.2)',
    borderLeftWidth: 4,
    borderLeftColor: '#f59e0b',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 6,
    marginBottom: 8,
  },
  notificationText: {
    color: '#fcd34d',
    fontSize: 12,
    fontWeight: '500',
  },
  tabsContainer: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginTop: 15,
    marginBottom: 15,
    gap: 8,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: 'rgba(30, 41, 59, 0.6)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(71, 85, 105, 0.5)',
    alignItems: 'center',
  },
  tabActive: {
    backgroundColor: 'rgba(34, 211, 238, 0.2)',
    borderColor: '#22d3ee',
  },
  tabIcon: {
    fontSize: 18,
    marginBottom: 4,
  },
  tabLabel: {
    fontSize: 10,
    color: '#cbd5e1',
    fontWeight: '500',
  },
  contentArea: {
    marginHorizontal: 20,
    marginBottom: 15,
    height: 300,
    backgroundColor: 'rgba(30, 41, 59, 0.4)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(34, 211, 238, 0.2)',
    overflow: 'hidden',
  },
  chatContainer: {
    flex: 1,
    padding: 12,
  },
  messageBubble: {
    marginBottom: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    maxWidth: '85%',
  },
  userBubble: {
    alignSelf: 'flex-end',
    backgroundColor: 'rgba(59, 130, 246, 0.3)',
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.5)',
  },
  assistantBubble: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(34, 211, 238, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(34, 211, 238, 0.3)',
  },
  messageText: {
    color: '#e2e8f0',
    fontSize: 13,
    lineHeight: 18,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 150,
  },
  emptyText: {
    color: '#64748b',
    fontSize: 14,
  },
  itemContainer: {
    flex: 1,
    padding: 12,
  },
  messageItem: {
    paddingVertical: 12,
    paddingHorizontal: 12,
    backgroundColor: 'rgba(30, 41, 59, 0.5)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(71, 85, 105, 0.3)',
    flexDirection: 'column',
  },
  callItem: {
    paddingVertical: 12,
    paddingHorizontal: 12,
    backgroundColor: 'rgba(30, 41, 59, 0.5)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(71, 85, 105, 0.3)',
  },
  emailItem: {
    paddingVertical: 12,
    paddingHorizontal: 12,
    backgroundColor: 'rgba(30, 41, 59, 0.5)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(71, 85, 105, 0.3)',
  },
  itemTitle: {
    color: '#e2e8f0',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  itemSubtitle: {
    color: '#cbd5e1',
    fontSize: 12,
    marginBottom: 4,
  },
  itemTime: {
    color: '#64748b',
    fontSize: 11,
  },
  unreadBadge: {
    position: 'absolute',
    right: 12,
    top: '50%',
    color: '#22d3ee',
    fontSize: 16,
  },
  quickCommandsContainer: {
    marginHorizontal: 20,
    paddingVertical: 15,
  },
  quickCommandsTitle: {
    color: '#22d3ee',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 10,
  },
  commandsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  commandButton: {
    flex: 1,
    minWidth: '48%',
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: 'rgba(34, 211, 238, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(34, 211, 238, 0.3)',
    borderRadius: 6,
    alignItems: 'center',
  },
  commandButtonText: {
    color: '#22d3ee',
    fontSize: 11,
    fontWeight: '500',
    textAlign: 'center',
  },
});
