import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import {
  insertAssignmentSchema,
  insertSubmissionSchema,
  insertDiscussionSchema,
  insertMessageSchema,
  insertAnnouncementSchema,
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  app.get("/api/users", async (_req, res) => {
    const users = await storage.getUsers();
    res.json(users);
  });

  app.get("/api/students", async (_req, res) => {
    const students = await storage.getUsersByRole("student");
    res.json(students);
  });

  app.get("/api/assignments", async (_req, res) => {
    const assignments = await storage.getAssignments();
    res.json(assignments);
  });

  app.post("/api/assignments", async (req, res) => {
    try {
      const data = insertAssignmentSchema.parse(req.body);
      const assignment = await storage.createAssignment(data);
      res.json(assignment);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.get("/api/submissions", async (req, res) => {
    const studentId = req.query.studentId as string | undefined;
    const submissions = await storage.getSubmissions(studentId);
    res.json(submissions);
  });

  app.post("/api/submissions", async (req, res) => {
    try {
      const data = insertSubmissionSchema.parse(req.body);
      const submission = await storage.createSubmission(data);
      res.json(submission);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.get("/api/discussions", async (req, res) => {
    const searchQuery = req.query.searchQuery as string | undefined;
    const tags = req.query.tags ? (req.query.tags as string).split(",") : undefined;
    const discussions = await storage.getDiscussions(searchQuery, tags);
    res.json(discussions);
  });

  app.post("/api/discussions", async (req, res) => {
    try {
      const data = insertDiscussionSchema.parse(req.body);
      const discussion = await storage.createDiscussion(data);
      res.json(discussion);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.get("/api/messages", async (req, res) => {
    const channelId = (req.query.channelId as string) || "general";
    const messages = await storage.getMessages(channelId);
    res.json(messages);
  });

  app.post("/api/messages", async (req, res) => {
    try {
      const data = insertMessageSchema.parse(req.body);
      const message = await storage.createMessage(data);
      res.json(message);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.get("/api/announcements", async (_req, res) => {
    const announcements = await storage.getAnnouncements();
    res.json(announcements);
  });

  app.post("/api/announcements", async (req, res) => {
    try {
      const data = insertAnnouncementSchema.parse(req.body);
      const announcement = await storage.createAnnouncement(data);
      res.json(announcement);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.get("/api/leaderboard", async (_req, res) => {
    const students = await storage.getUsersByRole("student");
    const sorted = students.sort((a, b) => b.points - a.points);
    res.json(sorted);
  });

  app.get("/api/student/achievements", async (req, res) => {
    const studentId = (req.query.userId as string) || "s1";
    const achievements = await storage.getAchievements(studentId);
    res.json(achievements);
  });

  app.get("/api/student/stats", async (req, res) => {
    const studentId = (req.query.userId as string) || "s1";
    const assignments = await storage.getAssignments();
    const submissions = await storage.getSubmissions(studentId);
    
    const upcomingAssignments = assignments
      .filter(a => new Date(a.dueDate) > new Date())
      .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());

    const completedThisWeek = submissions.filter(s => {
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      return new Date(s.submittedAt) >= weekAgo;
    }).length;

    const totalAssignments = assignments.length;
    const completedAssignments = submissions.length;
    const assignmentProgress = totalAssignments > 0 ? Math.round((completedAssignments / totalAssignments) * 100) : 0;

    const gradedSubmissions = submissions.filter(s => s.grade !== null);
    const quizAverage = gradedSubmissions.length > 0
      ? Math.round(gradedSubmissions.reduce((sum, s) => sum + (s.grade || 0), 0) / gradedSubmissions.length)
      : 0;

    const discussions = await storage.getDiscussions();
    const forumPosts = discussions.filter(d => d.authorId === studentId).length;

    res.json({
      assignmentsDue: upcomingAssignments.length,
      completedThisWeek,
      forumPosts,
      courseProgress: Math.min(assignmentProgress + 10, 100),
      assignmentProgress,
      quizAverage,
      upcomingAssignments: upcomingAssignments.slice(0, 5),
    });
  });

  app.get("/api/student/weekly-activity", async (req, res) => {
    const studentId = (req.query.userId as string) || "s1";
    
    const activityData = {
      s1: [
        { day: "Mon", activities: 12 },
        { day: "Tue", activities: 18 },
        { day: "Wed", activities: 15 },
        { day: "Thu", activities: 22 },
        { day: "Fri", activities: 19 },
        { day: "Sat", activities: 8 },
        { day: "Sun", activities: 5 },
      ],
      s2: [
        { day: "Mon", activities: 10 },
        { day: "Tue", activities: 14 },
        { day: "Wed", activities: 12 },
        { day: "Thu", activities: 16 },
        { day: "Fri", activities: 15 },
        { day: "Sat", activities: 6 },
        { day: "Sun", activities: 4 },
      ],
      default: [
        { day: "Mon", activities: 8 },
        { day: "Tue", activities: 10 },
        { day: "Wed", activities: 9 },
        { day: "Thu", activities: 12 },
        { day: "Fri", activities: 11 },
        { day: "Sat", activities: 5 },
        { day: "Sun", activities: 3 },
      ],
    };

    res.json(activityData[studentId as keyof typeof activityData] || activityData.default);
  });

  app.get("/api/educator/stats", async (req, res) => {
    const educatorId = (req.query.userId as string) || "e1";
    const students = await storage.getUsersByRole("student");
    const assignments = await storage.getAssignments();
    const submissions = await storage.getSubmissions();

    const activeAssignments = assignments.filter(a => a.status === "active" && a.createdBy === educatorId).length;
    const pendingSubmissions = submissions.filter(s => s.grade === null).length;

    const statsData = {
      e1: {
        avgEngagement: 78,
        topPerformers: [
          { name: "Alice Chen", completionRate: 95, points: 2450 },
          { name: "Bob Smith", completionRate: 88, points: 1920 },
          { name: "Carol Johnson", completionRate: 82, points: 1650 },
        ],
        recentActivity: [
          {
            studentName: "Alice Chen",
            action: "Submitted assignment: Introduction to Web Development",
            type: "assignment",
            timestamp: new Date("2025-10-16T14:30:00"),
          },
          {
            studentName: "David Lee",
            action: "Posted in forum: Sharing my portfolio for feedback",
            type: "discussion",
            timestamp: new Date("2025-10-16T09:15:00"),
          },
          {
            studentName: "Bob Smith",
            action: "Answered question in Q&A",
            type: "message",
            timestamp: new Date("2025-10-15T16:20:00"),
          },
        ],
      },
      e2: {
        avgEngagement: 72,
        topPerformers: [
          { name: "Bob Smith", completionRate: 92, points: 1920 },
          { name: "Alice Chen", completionRate: 88, points: 2450 },
          { name: "David Lee", completionRate: 85, points: 1480 },
        ],
        recentActivity: [
          {
            studentName: "Carol Johnson",
            action: "Submitted assignment: Database Design Project",
            type: "assignment",
            timestamp: new Date("2025-10-16T15:45:00"),
          },
          {
            studentName: "Emma Wilson",
            action: "Posted question about SQL joins",
            type: "discussion",
            timestamp: new Date("2025-10-16T11:20:00"),
          },
          {
            studentName: "Frank Garcia",
            action: "Completed quiz on data structures",
            type: "message",
            timestamp: new Date("2025-10-15T14:30:00"),
          },
        ],
      },
    };

    const data = statsData[educatorId as keyof typeof statsData] || statsData.e1;

    res.json({
      totalStudents: students.length,
      avgEngagement: data.avgEngagement,
      activeAssignments,
      pendingReviews: pendingSubmissions,
      topPerformers: data.topPerformers,
      recentActivity: data.recentActivity,
    });
  });

  app.get("/api/educator/engagement-trends", async (req, res) => {
    const educatorId = (req.query.userId as string) || "e1";
    
    const trendsData = {
      e1: [
        { date: "Oct 3", assignments: 15, discussions: 8, messages: 22 },
        { date: "Oct 4", assignments: 18, discussions: 12, messages: 28 },
        { date: "Oct 5", assignments: 12, discussions: 10, messages: 25 },
        { date: "Oct 6", assignments: 20, discussions: 15, messages: 30 },
        { date: "Oct 7", assignments: 16, discussions: 11, messages: 26 },
        { date: "Oct 8", assignments: 14, discussions: 9, messages: 20 },
        { date: "Oct 9", assignments: 22, discussions: 14, messages: 32 },
        { date: "Oct 10", assignments: 19, discussions: 16, messages: 29 },
        { date: "Oct 11", assignments: 17, discussions: 13, messages: 27 },
        { date: "Oct 12", assignments: 21, discussions: 18, messages: 35 },
        { date: "Oct 13", assignments: 18, discussions: 12, messages: 28 },
        { date: "Oct 14", assignments: 23, discussions: 17, messages: 31 },
        { date: "Oct 15", assignments: 20, discussions: 15, messages: 33 },
        { date: "Oct 16", assignments: 19, discussions: 14, messages: 30 },
      ],
      e2: [
        { date: "Oct 3", assignments: 12, discussions: 6, messages: 18 },
        { date: "Oct 4", assignments: 15, discussions: 9, messages: 22 },
        { date: "Oct 5", assignments: 10, discussions: 7, messages: 20 },
        { date: "Oct 6", assignments: 16, discussions: 11, messages: 24 },
        { date: "Oct 7", assignments: 13, discussions: 8, messages: 21 },
        { date: "Oct 8", assignments: 11, discussions: 7, messages: 16 },
        { date: "Oct 9", assignments: 18, discussions: 10, messages: 26 },
        { date: "Oct 10", assignments: 15, discussions: 12, messages: 23 },
        { date: "Oct 11", assignments: 14, discussions: 10, messages: 22 },
        { date: "Oct 12", assignments: 17, discussions: 14, messages: 28 },
        { date: "Oct 13", assignments: 15, discussions: 9, messages: 22 },
        { date: "Oct 14", assignments: 19, discussions: 13, messages: 25 },
        { date: "Oct 15", assignments: 16, discussions: 11, messages: 26 },
        { date: "Oct 16", assignments: 15, discussions: 10, messages: 24 },
      ],
    };

    res.json(trendsData[educatorId as keyof typeof trendsData] || trendsData.e1);
  });

  app.get("/api/educator/alerts", async (req, res) => {
    const educatorId = (req.query.userId as string) || "e1";
    
    const alertsData = {
      e1: [
        {
          id: "alert1",
          studentId: "s6",
          studentName: "Frank Garcia",
          severity: "high" as const,
          reason: "No assignment submissions in the last 2 weeks",
          metrics: {
            assignmentCompletion: 35,
            forumParticipation: 2,
            lastActive: "5 days ago",
          },
          suggestions: [
            "Send a personalized check-in email",
            "Offer extra office hours support",
            "Review assignment difficulty level",
          ],
        },
        {
          id: "alert2",
          studentId: "s5",
          studentName: "Emma Wilson",
          severity: "medium" as const,
          reason: "Declining forum participation over the past week",
          metrics: {
            assignmentCompletion: 72,
            forumParticipation: 3,
            lastActive: "2 days ago",
          },
          suggestions: [
            "Encourage participation in group discussions",
            "Assign peer review activities",
          ],
        },
        {
          id: "alert3",
          studentId: "s4",
          studentName: "David Lee",
          severity: "low" as const,
          reason: "Missed one assignment deadline",
          metrics: {
            assignmentCompletion: 78,
            forumParticipation: 7,
            lastActive: "1 day ago",
          },
          suggestions: [
            "Send gentle reminder about upcoming deadlines",
            "Check if extension is needed",
          ],
        },
      ],
      e2: [
        {
          id: "alert4",
          studentId: "s5",
          studentName: "Emma Wilson",
          severity: "high" as const,
          reason: "Low quiz scores on recent database assignments",
          metrics: {
            assignmentCompletion: 68,
            forumParticipation: 4,
            lastActive: "1 day ago",
          },
          suggestions: [
            "Schedule one-on-one tutoring session",
            "Provide additional practice materials",
            "Connect with peer study group",
          ],
        },
        {
          id: "alert5",
          studentId: "s6",
          studentName: "Frank Garcia",
          severity: "medium" as const,
          reason: "Inconsistent attendance in office hours",
          metrics: {
            assignmentCompletion: 55,
            forumParticipation: 5,
            lastActive: "3 days ago",
          },
          suggestions: [
            "Send reminder about available support resources",
            "Check if alternative office hours times work better",
          ],
        },
      ],
    };

    res.json(alertsData[educatorId as keyof typeof alertsData] || alertsData.e1);
  });

  app.get("/api/educator/heatmap", async (req, res) => {
    const educatorId = (req.query.userId as string) || "e1";
    
    res.json([
      {
        day: "Mon",
        hours: [10, 15, 20, 25, 45, 60, 75, 80, 85, 70, 55, 40, 35, 30, 25, 20, 15, 10, 5, 3, 2, 1, 1, 0],
      },
      {
        day: "Tue",
        hours: [5, 10, 15, 20, 40, 65, 80, 85, 90, 75, 60, 45, 40, 35, 30, 25, 20, 15, 10, 5, 3, 2, 1, 1],
      },
      {
        day: "Wed",
        hours: [8, 12, 18, 22, 42, 62, 78, 88, 92, 78, 62, 48, 42, 38, 32, 28, 22, 18, 12, 8, 5, 3, 2, 1],
      },
      {
        day: "Thu",
        hours: [6, 11, 17, 23, 43, 63, 77, 87, 88, 72, 58, 44, 38, 33, 28, 23, 18, 13, 9, 6, 4, 2, 1, 1],
      },
      {
        day: "Fri",
        hours: [9, 14, 19, 24, 44, 64, 79, 89, 91, 76, 61, 46, 41, 36, 31, 26, 21, 16, 11, 7, 4, 3, 2, 1],
      },
      {
        day: "Sat",
        hours: [3, 5, 8, 12, 20, 30, 35, 40, 38, 32, 25, 18, 15, 12, 10, 8, 6, 4, 3, 2, 1, 1, 0, 0],
      },
      {
        day: "Sun",
        hours: [2, 4, 6, 10, 15, 22, 28, 32, 30, 25, 20, 15, 12, 10, 8, 6, 4, 3, 2, 1, 1, 0, 0, 0],
      },
    ]);
  });

  app.get("/api/educator/student-metrics", async (_req, res) => {
    res.json([
      { studentId: "s1", completionRate: 95, engagementScore: 9, trend: "up" },
      { studentId: "s2", completionRate: 88, engagementScore: 8, trend: "up" },
      { studentId: "s3", completionRate: 82, engagementScore: 7, trend: "up" },
      { studentId: "s4", completionRate: 78, engagementScore: 7, trend: "down" },
      { studentId: "s5", completionRate: 72, engagementScore: 6, trend: "down" },
      { studentId: "s6", completionRate: 35, engagementScore: 3, trend: "down" },
    ]);
  });

  const httpServer = createServer(app);

  return httpServer;
}
