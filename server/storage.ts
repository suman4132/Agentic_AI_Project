import type {
  User, InsertUser,
  Assignment, InsertAssignment,
  Submission, InsertSubmission,
  Discussion, InsertDiscussion,
  Reply, InsertReply,
  Message, InsertMessage,
  Announcement, InsertAnnouncement,
  Achievement,
  EngagementMetric,
  Poll,
  Quiz,
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUsers(): Promise<User[]>;
  getUser(id: string): Promise<User | undefined>;
  getUsersByRole(role: string): Promise<User[]>;
  createUser(user: InsertUser): Promise<User>;
  
  getAssignments(): Promise<Assignment[]>;
  getAssignment(id: string): Promise<Assignment | undefined>;
  createAssignment(assignment: InsertAssignment): Promise<Assignment>;
  
  getSubmissions(studentId?: string): Promise<Submission[]>;
  getSubmission(id: string): Promise<Submission | undefined>;
  createSubmission(submission: InsertSubmission): Promise<Submission>;
  
  getDiscussions(searchQuery?: string, tags?: string[]): Promise<Discussion[]>;
  getDiscussion(id: string): Promise<Discussion | undefined>;
  createDiscussion(discussion: InsertDiscussion): Promise<Discussion>;
  
  getReplies(discussionId: string): Promise<Reply[]>;
  createReply(reply: InsertReply): Promise<Reply>;
  
  getMessages(channelId: string): Promise<Message[]>;
  createMessage(message: InsertMessage): Promise<Message>;
  
  getAnnouncements(): Promise<Announcement[]>;
  createAnnouncement(announcement: InsertAnnouncement): Promise<Announcement>;
  
  getAchievements(userId: string): Promise<Achievement[]>;
  
  getEngagementMetrics(studentId: string): Promise<EngagementMetric[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private assignments: Map<string, Assignment>;
  private submissions: Map<string, Submission>;
  private discussions: Map<string, Discussion>;
  private replies: Map<string, Reply>;
  private messages: Map<string, Message>;
  private announcements: Map<string, Announcement>;
  private achievements: Map<string, Achievement>;
  private engagementMetrics: Map<string, EngagementMetric>;

  constructor() {
    this.users = new Map();
    this.assignments = new Map();
    this.submissions = new Map();
    this.discussions = new Map();
    this.replies = new Map();
    this.messages = new Map();
    this.announcements = new Map();
    this.achievements = new Map();
    this.engagementMetrics = new Map();
    
    this.initializeMockData();
  }

  private initializeMockData() {
    const students: User[] = [
      {
        id: "s1",
        username: "alice.chen",
        email: "alice.chen@school.edu",
        fullName: "Alice Chen",
        role: "student",
        avatar: null,
        points: 2450,
        level: 5,
        joinedAt: new Date("2024-09-01"),
      },
      {
        id: "s2",
        username: "bob.smith",
        email: "bob.smith@school.edu",
        fullName: "Bob Smith",
        role: "student",
        avatar: null,
        points: 1920,
        level: 4,
        joinedAt: new Date("2024-09-01"),
      },
      {
        id: "s3",
        username: "carol.johnson",
        email: "carol.johnson@school.edu",
        fullName: "Carol Johnson",
        role: "student",
        avatar: null,
        points: 1650,
        level: 3,
        joinedAt: new Date("2024-09-05"),
      },
      {
        id: "s4",
        username: "david.lee",
        email: "david.lee@school.edu",
        fullName: "David Lee",
        role: "student",
        avatar: null,
        points: 1480,
        level: 3,
        joinedAt: new Date("2024-09-01"),
      },
      {
        id: "s5",
        username: "emma.wilson",
        email: "emma.wilson@school.edu",
        fullName: "Emma Wilson",
        role: "student",
        avatar: null,
        points: 1210,
        level: 2,
        joinedAt: new Date("2024-09-10"),
      },
      {
        id: "s6",
        username: "frank.garcia",
        email: "frank.garcia@school.edu",
        fullName: "Frank Garcia",
        role: "student",
        avatar: null,
        points: 890,
        level: 2,
        joinedAt: new Date("2024-09-15"),
      },
    ];

    const educators: User[] = [
      {
        id: "e1",
        username: "prof.anderson",
        email: "prof.anderson@school.edu",
        fullName: "Dr. Sarah Anderson",
        role: "educator",
        avatar: null,
        points: 0,
        level: 1,
        joinedAt: new Date("2023-08-15"),
      },
      {
        id: "e2",
        username: "prof.martinez",
        email: "prof.martinez@school.edu",
        fullName: "Dr. Carlos Martinez",
        role: "educator",
        avatar: null,
        points: 0,
        level: 1,
        joinedAt: new Date("2023-08-15"),
      },
    ];

    [...students, ...educators].forEach(user => this.users.set(user.id, user));

    const assignments: Assignment[] = [
      {
        id: "a1",
        title: "Introduction to Web Development",
        description: "Create a personal portfolio website using HTML, CSS, and JavaScript. Include at least 3 sections: About, Projects, and Contact.",
        dueDate: new Date("2025-10-25T23:59:00"),
        points: 100,
        createdBy: "e1",
        createdAt: new Date("2025-10-10"),
        status: "active",
      },
      {
        id: "a2",
        title: "React Component Challenge",
        description: "Build a reusable component library with at least 5 components. Document usage with examples.",
        dueDate: new Date("2025-10-30T23:59:00"),
        points: 150,
        createdBy: "e1",
        createdAt: new Date("2025-10-12"),
        status: "active",
      },
      {
        id: "a3",
        title: "Database Design Project",
        description: "Design and implement a database schema for a library management system. Include ER diagram and SQL scripts.",
        dueDate: new Date("2025-11-05T23:59:00"),
        points: 120,
        createdBy: "e2",
        createdAt: new Date("2025-10-15"),
        status: "active",
      },
      {
        id: "a4",
        title: "Algorithm Analysis Essay",
        description: "Write a comprehensive analysis of sorting algorithms, comparing time and space complexity.",
        dueDate: new Date("2025-10-10T23:59:00"),
        points: 80,
        createdBy: "e2",
        createdAt: new Date("2025-09-25"),
        status: "active",
      },
    ];

    assignments.forEach(assignment => this.assignments.set(assignment.id, assignment));

    const submissions: Submission[] = [
      {
        id: "sub1",
        assignmentId: "a4",
        studentId: "s1",
        content: "My comprehensive analysis of sorting algorithms including bubble sort, merge sort, and quick sort with detailed complexity analysis.",
        submittedAt: new Date("2025-10-09"),
        grade: 95,
        feedback: "Excellent analysis! Very thorough understanding of the concepts.",
        status: "graded",
      },
      {
        id: "sub2",
        assignmentId: "a4",
        studentId: "s2",
        content: "Analysis of common sorting algorithms with code examples and performance comparisons.",
        submittedAt: new Date("2025-10-10"),
        grade: 88,
        feedback: "Good work! Could use more detail on space complexity.",
        status: "graded",
      },
      {
        id: "sub3",
        assignmentId: "a4",
        studentId: "s3",
        content: "Sorting algorithm analysis with visual diagrams and complexity breakdowns.",
        submittedAt: new Date("2025-10-09"),
        grade: null,
        feedback: null,
        status: "submitted",
      },
    ];

    submissions.forEach(submission => this.submissions.set(submission.id, submission));

    const discussions: Discussion[] = [
      {
        id: "d1",
        title: "Best practices for React Hooks?",
        content: "I'm working on my React project and wondering what are the best practices for using hooks. Should I create custom hooks for everything?",
        authorId: "s2",
        tags: ["React", "Help", "Course"],
        likes: 12,
        replyCount: 5,
        createdAt: new Date("2025-10-14T10:30:00"),
        isPoll: false,
        isQuiz: false,
      },
      {
        id: "d2",
        title: "Study group for Database Design?",
        content: "Anyone interested in forming a study group for the upcoming database design project? We could meet twice a week.",
        authorId: "s1",
        tags: ["Project", "General"],
        likes: 8,
        replyCount: 7,
        createdAt: new Date("2025-10-15T14:20:00"),
        isPoll: false,
        isQuiz: false,
      },
      {
        id: "d3",
        title: "Question about Assignment 2",
        content: "For the React component library, do we need to include TypeScript definitions or is JavaScript okay?",
        authorId: "s3",
        tags: ["Assignment", "Help"],
        likes: 6,
        replyCount: 3,
        createdAt: new Date("2025-10-15T16:45:00"),
        isPoll: false,
        isQuiz: false,
      },
      {
        id: "d4",
        title: "Sharing my portfolio for feedback",
        content: "I just finished my portfolio website for Assignment 1. Would love to get some feedback before submitting!",
        authorId: "s4",
        tags: ["Assignment", "General"],
        likes: 15,
        replyCount: 9,
        createdAt: new Date("2025-10-16T09:15:00"),
        isPoll: false,
        isQuiz: false,
      },
    ];

    discussions.forEach(discussion => this.discussions.set(discussion.id, discussion));

    const messages: Message[] = [
      {
        id: "m1",
        content: "Hey everyone! Looking forward to this semester!",
        senderId: "s1",
        channelId: "general",
        createdAt: new Date("2025-10-10T08:00:00"),
        isQuestion: false,
      },
      {
        id: "m2",
        content: "Same here! The projects look really interesting.",
        senderId: "s2",
        channelId: "general",
        createdAt: new Date("2025-10-10T08:15:00"),
        isQuestion: false,
      },
      {
        id: "m3",
        content: "Can someone explain the difference between props and state in React?",
        senderId: "s5",
        channelId: "qa",
        createdAt: new Date("2025-10-14T13:30:00"),
        isQuestion: true,
      },
      {
        id: "m4",
        content: "Props are passed from parent to child, while state is managed within a component. Props are immutable from the child's perspective.",
        senderId: "s1",
        channelId: "qa",
        createdAt: new Date("2025-10-14T13:45:00"),
        isQuestion: false,
      },
      {
        id: "m5",
        content: "Don't forget the assignment due tomorrow!",
        senderId: "s3",
        channelId: "assignments",
        createdAt: new Date("2025-10-15T20:00:00"),
        isQuestion: false,
      },
    ];

    messages.forEach(message => this.messages.set(message.id, message));

    const announcements: Announcement[] = [
      {
        id: "ann1",
        title: "Welcome to the Fall Semester!",
        content: "Welcome everyone! We have an exciting semester ahead. Please check the course syllabus and complete the introductory assignment by next week.",
        createdBy: "e1",
        targetRole: null,
        createdAt: new Date("2025-09-01T09:00:00"),
        priority: "normal",
      },
      {
        id: "ann2",
        title: "Office Hours This Week",
        content: "I'll be holding extra office hours this week on Tuesday and Thursday from 3-5 PM. Feel free to stop by with any questions!",
        createdBy: "e1",
        targetRole: "student",
        createdAt: new Date("2025-10-13T10:00:00"),
        priority: "normal",
      },
      {
        id: "ann3",
        title: "Midterm Exam Schedule",
        content: "The midterm exam will be held on November 15th at 2 PM in the main lecture hall. Please review chapters 1-5.",
        createdBy: "e2",
        targetRole: "student",
        createdAt: new Date("2025-10-14T14:00:00"),
        priority: "high",
      },
      {
        id: "ann4",
        title: "Guest Lecturer Next Week",
        content: "We're excited to have Dr. Emily Zhang from Tech Corp join us next week to discuss industry trends in web development.",
        createdBy: "e1",
        targetRole: null,
        createdAt: new Date("2025-10-15T11:00:00"),
        priority: "normal",
      },
    ];

    announcements.forEach(announcement => this.announcements.set(announcement.id, announcement));

    const achievements: Achievement[] = [
      {
        id: "ach1",
        userId: "s1",
        badgeType: "first_post",
        earnedAt: new Date("2025-09-05"),
        title: "First Post",
        description: "Made your first forum post",
      },
      {
        id: "ach2",
        userId: "s1",
        badgeType: "top_contributor",
        earnedAt: new Date("2025-10-01"),
        title: "Top Contributor",
        description: "Ranked in top 3 on the leaderboard",
      },
      {
        id: "ach3",
        userId: "s1",
        badgeType: "quiz_master",
        earnedAt: new Date("2025-10-10"),
        title: "Quiz Master",
        description: "Scored 100% on 3 quizzes",
      },
      {
        id: "ach4",
        userId: "s1",
        badgeType: "perfect_score",
        earnedAt: new Date("2025-10-09"),
        title: "Perfect Score",
        description: "Received a perfect score on an assignment",
      },
      {
        id: "ach5",
        userId: "s2",
        badgeType: "first_post",
        earnedAt: new Date("2025-09-06"),
        title: "First Post",
        description: "Made your first forum post",
      },
      {
        id: "ach6",
        userId: "s2",
        badgeType: "helping_hand",
        earnedAt: new Date("2025-10-14"),
        title: "Helping Hand",
        description: "Helped 10 classmates with questions",
      },
    ];

    achievements.forEach(achievement => this.achievements.set(achievement.id, achievement));
  }

  async getUsers(): Promise<User[]> {
    return Array.from(this.users.values());
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUsersByRole(role: string): Promise<User[]> {
    return Array.from(this.users.values()).filter(user => user.role === role);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = {
      ...insertUser,
      id,
      points: 0,
      level: 1,
      joinedAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async getAssignments(): Promise<Assignment[]> {
    return Array.from(this.assignments.values());
  }

  async getAssignment(id: string): Promise<Assignment | undefined> {
    return this.assignments.get(id);
  }

  async createAssignment(insertAssignment: InsertAssignment): Promise<Assignment> {
    const id = randomUUID();
    const assignment: Assignment = {
      ...insertAssignment,
      id,
      createdAt: new Date(),
    };
    this.assignments.set(id, assignment);
    return assignment;
  }

  async getSubmissions(studentId?: string): Promise<Submission[]> {
    const submissions = Array.from(this.submissions.values());
    if (studentId) {
      return submissions.filter(s => s.studentId === studentId);
    }
    return submissions;
  }

  async getSubmission(id: string): Promise<Submission | undefined> {
    return this.submissions.get(id);
  }

  async createSubmission(insertSubmission: InsertSubmission): Promise<Submission> {
    const id = randomUUID();
    const submission: Submission = {
      ...insertSubmission,
      id,
      submittedAt: new Date(),
    };
    this.submissions.set(id, submission);
    return submission;
  }

  async getDiscussions(searchQuery?: string, tags?: string[]): Promise<Discussion[]> {
    let discussions = Array.from(this.discussions.values());
    
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      discussions = discussions.filter(
        d => d.title.toLowerCase().includes(query) || d.content.toLowerCase().includes(query)
      );
    }
    
    if (tags && tags.length > 0) {
      discussions = discussions.filter(
        d => d.tags.some(tag => tags.includes(tag))
      );
    }
    
    return discussions.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async getDiscussion(id: string): Promise<Discussion | undefined> {
    return this.discussions.get(id);
  }

  async createDiscussion(insertDiscussion: InsertDiscussion): Promise<Discussion> {
    const id = randomUUID();
    const discussion: Discussion = {
      ...insertDiscussion,
      id,
      likes: 0,
      replyCount: 0,
      createdAt: new Date(),
    };
    this.discussions.set(id, discussion);
    return discussion;
  }

  async getReplies(discussionId: string): Promise<Reply[]> {
    return Array.from(this.replies.values()).filter(r => r.discussionId === discussionId);
  }

  async createReply(insertReply: InsertReply): Promise<Reply> {
    const id = randomUUID();
    const reply: Reply = {
      ...insertReply,
      id,
      likes: 0,
      createdAt: new Date(),
    };
    this.replies.set(id, reply);
    
    const discussion = this.discussions.get(insertReply.discussionId);
    if (discussion) {
      discussion.replyCount += 1;
      this.discussions.set(discussion.id, discussion);
    }
    
    return reply;
  }

  async getMessages(channelId: string): Promise<Message[]> {
    return Array.from(this.messages.values())
      .filter(m => m.channelId === channelId)
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  }

  async createMessage(insertMessage: InsertMessage): Promise<Message> {
    const id = randomUUID();
    const message: Message = {
      ...insertMessage,
      id,
      createdAt: new Date(),
    };
    this.messages.set(id, message);
    return message;
  }

  async getAnnouncements(): Promise<Announcement[]> {
    return Array.from(this.announcements.values())
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async createAnnouncement(insertAnnouncement: InsertAnnouncement): Promise<Announcement> {
    const id = randomUUID();
    const announcement: Announcement = {
      ...insertAnnouncement,
      id,
      createdAt: new Date(),
    };
    this.announcements.set(id, announcement);
    return announcement;
  }

  async getAchievements(userId: string): Promise<Achievement[]> {
    return Array.from(this.achievements.values()).filter(a => a.userId === userId);
  }

  async getEngagementMetrics(studentId: string): Promise<EngagementMetric[]> {
    return Array.from(this.engagementMetrics.values()).filter(m => m.studentId === studentId);
  }
}

export const storage = new MemStorage();
