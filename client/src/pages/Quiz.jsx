import React, { useState } from 'react';
import { FiCheck, FiX, FiAward } from 'react-icons/fi';
import './Quiz.css';

const Quiz = () => {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [showResult, setShowResult] = useState(false);
  const [showCertificate, setShowCertificate] = useState(false);

  const questions = [
    {
      question: 'What should you do during an earthquake?',
      options: [
        'Run outside immediately',
        'Drop, Cover, and Hold On',
        'Stand in a doorway',
        'Use the elevator'
      ],
      correct: 1,
      explanation: 'During an earthquake, you should Drop to the ground, take Cover under a sturdy table, and Hold On until shaking stops.'
    },
    {
      question: 'What is the minimum amount of water per person per day recommended for emergencies?',
      options: [
        '1 quart',
        '1 gallon',
        '2 gallons',
        '3 gallons'
      ],
      correct: 1,
      explanation: 'The recommended minimum is 1 gallon of water per person per day for drinking and sanitation.'
    },
    {
      question: 'What should you do if you are in a building during a fire?',
      options: [
        'Use the elevator',
        'Hide in a closet',
        'Use stairs and evacuate immediately',
        'Jump out of a window'
      ],
      correct: 2,
      explanation: 'Always use stairs to evacuate during a fire. Never use elevators as they may stop working.'
    },
    {
      question: 'How should you prepare for a flood?',
      options: [
        'Move to lower ground',
        'Stay near rivers',
        'Move to higher ground and follow evacuation orders',
        'Ignore warnings'
      ],
      correct: 2,
      explanation: 'During flood warnings, move to higher ground immediately and follow evacuation orders from authorities.'
    },
    {
      question: 'What is the first thing to do after a disaster?',
      options: [
        'Take photos for social media',
        'Check yourself and others for injuries',
        'Go sightseeing',
        'Ignore safety protocols'
      ],
      correct: 1,
      explanation: 'The first priority after a disaster is to check yourself and others for injuries and ensure safety.'
    }
  ];

  const handleAnswer = (index) => {
    setSelectedAnswer(index);
  };

  const handleNext = () => {
    if (selectedAnswer === questions[currentQuestion].correct) {
      setScore(score + 1);
    }
    
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
      setSelectedAnswer(null);
    } else {
      setShowResult(true);
      if (score + (selectedAnswer === questions[currentQuestion].correct ? 1 : 0) >= questions.length * 0.7) {
        setShowCertificate(true);
      }
    }
  };

  const resetQuiz = () => {
    setCurrentQuestion(0);
    setScore(0);
    setSelectedAnswer(null);
    setShowResult(false);
    setShowCertificate(false);
  };

  if (showResult) {
    const finalScore = score + (selectedAnswer === questions[questions.length - 1].correct ? 1 : 0);
    const percentage = Math.round((finalScore / questions.length) * 100);
    const passed = percentage >= 70;

    return (
      <div className="quiz-page">
        <div className="container">
          <div className="quiz-result">
            <h1>Quiz Results</h1>
            <div className="score-display">
              <div className="score-circle">
                <span className="score-number">{percentage}%</span>
                <span className="score-label">Score</span>
              </div>
              <p className="score-text">
                You got {finalScore} out of {questions.length} questions correct!
              </p>
            </div>
            
            {passed ? (
              <div className="success-message">
                <FiAward className="cert-icon" />
                <h2>Congratulations!</h2>
                <p>You passed the quiz with a score of {percentage}%</p>
                {showCertificate && (
                  <button className="btn btn-primary" onClick={() => window.print()}>
                    Download Certificate
                  </button>
                )}
              </div>
            ) : (
              <div className="fail-message">
                <h2>Keep Learning!</h2>
                <p>You scored {percentage}%. You need 70% to pass. Try again!</p>
              </div>
            )}

            <button className="btn btn-secondary" onClick={resetQuiz}>
              Take Quiz Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  const question = questions[currentQuestion];

  return (
    <div className="quiz-page">
      <div className="page-header">
        <div className="container">
          <h1>Disaster Readiness Quiz</h1>
          <p>Test your knowledge on disaster preparedness</p>
        </div>
      </div>

      <div className="container">
        <div className="quiz-container">
          <div className="quiz-progress">
            <div className="progress-bar">
              <div
                className="progress-fill"
                style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
              ></div>
            </div>
            <span className="progress-text">
              Question {currentQuestion + 1} of {questions.length}
            </span>
          </div>

          <div className="question-card">
            <h2 className="question-text">{question.question}</h2>
            <div className="options">
              {question.options.map((option, index) => (
                <button
                  key={index}
                  className={`option-btn ${selectedAnswer === index ? 'selected' : ''}`}
                  onClick={() => handleAnswer(index)}
                >
                  {option}
                </button>
              ))}
            </div>

            {selectedAnswer !== null && (
              <div className={`explanation ${selectedAnswer === question.correct ? 'correct' : 'incorrect'}`}>
                {selectedAnswer === question.correct ? (
                  <>
                    <FiCheck className="icon" />
                    <span>Correct! {question.explanation}</span>
                  </>
                ) : (
                  <>
                    <FiX className="icon" />
                    <span>Incorrect. {question.explanation}</span>
                  </>
                )}
              </div>
            )}

            <button
              className="btn btn-primary btn-next"
              onClick={handleNext}
              disabled={selectedAnswer === null}
            >
              {currentQuestion < questions.length - 1 ? 'Next Question' : 'Finish Quiz'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Quiz;


