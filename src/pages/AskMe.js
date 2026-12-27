import React, { useEffect, useRef, useState } from 'react';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { Link } from 'react-router-dom';
import TextType from './TextType';
import './AskMe.css';

const askBlogBot = httpsCallable(getFunctions(), 'askBlogBot');

const GREETING =
  "Hi I'm DinaGPT! Ask me anything about a place, experience, or travel tip from my blog. I'll stick to what I've written.";

const AskMe = ({ setActive }) => {
  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [greetingDone, setGreetingDone] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    setActive('ask-me');
  }, [setActive]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView?.({ behavior: 'smooth' });
  }, [messages, loading, greetingDone]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const text = question.trim();
    if (!text || loading) return;

    const nextMessages = [...messages, { role: 'user', content: text, sources: [] }];
    setMessages(nextMessages);
    setQuestion('');
    setLoading(true);

    try {
      const history = nextMessages
        .slice(1, -1)
        .slice(-6)
        .map(({ role, content }) => ({ role, content }));
      const result = await askBlogBot({ question: text, history });
      setMessages((current) => [
        ...current,
        {
          role: 'assistant',
          content: result.data.answer,
          sources: result.data.sources || [],
        },
      ]);
    } catch (error) {
      console.error('Unable to get an answer from the blog assistant:', error);
      setMessages((current) => [
        ...current,
        {
          role: 'assistant',
          content: "I couldn't connect to the blog assistant. Please try again in a moment.",
          sources: [],
          isError: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return React.createElement(
    'main',
    { className: 'ask-me-page' },
    React.createElement(
      'header',
      { className: 'ask-me-heading' },
      React.createElement('h1', null, 'DinaGPT')
    ),
    React.createElement(
      'section',
      { className: 'ask-me-chat', 'aria-label': 'DinaGPT travel chat' },
      React.createElement(
        'div',
        { className: 'ask-me-messages', 'aria-live': 'polite' },
        React.createElement(
          'article',
          { className: 'ask-me-message assistant' },
          React.createElement(TextType, {
            as: 'p',
            text: GREETING,
            typingSpeed: 45,
            initialDelay: 300,
            pauseDuration: 0,
            deletingSpeed: 0,
            deleteMode: 'backspace',
            loop: false,
            showCursor: !greetingDone,
            hideCursorWhileTyping: false,
            cursorStyle: 'bar',
            cursorGlide: false,
            cursorColor: 'currentColor',
            cursorBlinkDuration: 0.5,
            typeEffect: 'none',
            mistakes: 0,
            startOnVisible: true,
            onSentenceComplete: () => setGreetingDone(true),
          })
        ),
        messages.map((message, index) =>
          React.createElement(
            'article',
            {
              className: `ask-me-message ${message.role}${message.isError ? ' error' : ''}`,
              key: `${message.role}-${index}`,
            },
            React.createElement('p', null, message.content),
            message.sources.length > 0 &&
              React.createElement(
                'div',
                { className: 'ask-me-sources' },
                React.createElement('span', null, 'From the blog'),
                message.sources.map((source) =>
                  React.createElement(
                    Link,
                    { key: source.id, to: `/detail/${encodeURIComponent(source.id)}` },
                    source.title,
                    source.location ? ` · ${source.location}` : ''
                  )
                )
              )
          )
        ),
        loading &&
          React.createElement(
            'p',
            { className: 'ask-me-loading', role: 'status' },
            'Looking through the travel stories…'
          ),
        React.createElement('div', { ref: messagesEndRef })
      ),
      React.createElement(
        'form',
        { className: 'ask-me-form', onSubmit: handleSubmit },
        React.createElement(
          'label',
          { className: 'visually-hidden', htmlFor: 'ask-me-question' },
          'Your travel question'
        ),
        React.createElement('textarea', {
          id: 'ask-me-question',
          value: question,
          onChange: (event) => setQuestion(event.target.value),
          placeholder: 'Ask about a place, a meal, getting around…',
          maxLength: 500,
          rows: 2,
          disabled: loading,
        }),
        React.createElement(
          'button',
          { type: 'submit', disabled: loading || !question.trim() },
          loading ? 'Asking…' : 'Ask'
        )
      ),
      React.createElement(
        'p',
        { className: 'ask-me-note' },
        'Answers are based only on my written experiences.'
      )
    )
  );
};

export default AskMe;