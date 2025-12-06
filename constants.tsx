import { Form, QuestionType, FormResponse } from './types';

export const INITIAL_FORM: Form = {
  id: 'InstaShortlistValidationForm',
  title: 'Hiring Process Validation',
  description: 'Help us improve our sourcing tools by sharing your experience.',
  createdAt: new Date().toISOString(),
  responses: [],
  questions: [
    {
      id: 'q1',
      type: QuestionType.LONG_TEXT,
      title: 'Briefly describe the current hiring process in your team or department.',
      required: true
    },
    {
      id: 'q2',
      type: QuestionType.LONG_TEXT,
      title: 'Walk me through the last time you had to shortlist candidates. What happened?',
      required: true
    },
    {
      id: 'q3',
      type: QuestionType.MULTIPLE_CHOICE,
      title: 'How often is your sourcing/shortlisting process difficult?',
      required: true,
      options: [
        { id: 'opt1', label: 'Rarely' },
        { id: 'opt2', label: 'Sometimes' },
        { id: 'opt3', label: 'Often' },
        { id: 'opt4', label: 'Almost Always' }
      ]
    },
    {
      id: 'q4',
      type: QuestionType.MULTIPLE_CHOICE,
      title: 'What tools do you use today for sourcing and shortlisting?',
      required: false,
      options: [
        { id: 't1', label: 'LinkedIn Recruiter' },
        { id: 't2', label: 'ATS' },
        { id: 't3', label: 'Spreadsheets' },
        { id: 't4', label: 'Email' },
        { id: 't5', label: 'AI Tools' },
        { id: 't6', label: 'Other' }
      ]
    },
    {
      id: 'q5',
      type: QuestionType.RATING,
      title: 'On a scale of 1-10, how satisfied are you with your current tools?',
      required: true
    },
    {
      id: 'qFinal',
      type: QuestionType.VOICE,
      title: 'Please leave your final thoughts or feedback via voice message.',
      description: 'This helps us capture nuance that text misses.',
      required: false,
      maxDuration: 120
    }
  ]
};

// Generate some fake responses for the Insights view
const MOCK_RESPONSES: FormResponse[] = Array.from({ length: 15 }).map((_, i) => ({
  id: `resp_${i}`,
  date: new Date(Date.now() - Math.random() * 1000000000).toISOString(),
  answers: {
    'q3': ['Rarely', 'Sometimes', 'Often', 'Almost Always'][Math.floor(Math.random() * 4)],
    'q5': Math.floor(Math.random() * 10) + 1,
    'q4': ['LinkedIn Recruiter', 'ATS'][Math.floor(Math.random() * 2)]
  }
}));

INITIAL_FORM.responses = MOCK_RESPONSES;
