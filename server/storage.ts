import { 
  type User, 
  type InsertUser,
  type Project,
  type InsertProject,
  type UserProject,
  type InsertUserProject,
  type SkillAssessment,
  type InsertSkillAssessment,
  type Recommendation,
  type InsertRecommendation
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;

  // Projects
  getAllProjects(): Promise<Project[]>;
  getProject(id: string): Promise<Project | undefined>;
  createProject(project: InsertProject): Promise<Project>;

  // User Projects
  getUserProjects(userId: string): Promise<UserProject[]>;
  getUserProject(userId: string, projectId: string): Promise<UserProject | undefined>;
  createUserProject(userProject: InsertUserProject): Promise<UserProject>;
  updateUserProject(id: string, updates: Partial<UserProject>): Promise<UserProject | undefined>;

  // Skill Assessments
  getUserSkillAssessments(userId: string): Promise<SkillAssessment[]>;
  createSkillAssessment(assessment: InsertSkillAssessment): Promise<SkillAssessment>;

  // Recommendations
  getUserRecommendations(userId: string): Promise<Recommendation[]>;
  createRecommendation(recommendation: InsertRecommendation): Promise<Recommendation>;
  clearUserRecommendations(userId: string): Promise<void>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private projects: Map<string, Project>;
  private userProjects: Map<string, UserProject>;
  private skillAssessments: Map<string, SkillAssessment>;
  private recommendations: Map<string, Recommendation>;

  constructor() {
    this.users = new Map();
    this.projects = new Map();
    this.userProjects = new Map();
    this.skillAssessments = new Map();
    this.recommendations = new Map();
    
    // Initialize with sample projects and demo user
    this.initializeSampleProjects();
    this.initializeDemoUser();
  }

  private initializeSampleProjects() {
    const sampleProjects: InsertProject[] = [
      {
        title: "Build a Task Manager App",
        description: "Create a full-featured task management application with drag-and-drop functionality, user authentication, and data persistence.",
        category: "Frontend",
        difficulty: "beginner",
        estimatedDays: 3,
        skills: ["React Hooks", "CSS Grid", "Local Storage"],
        learningObjectives: ["Understand React component lifecycle", "Implement state management patterns", "Practice responsive design principles"],
        prerequisites: ["HTML/CSS Basics", "JavaScript ES6+"],
        iconType: "react",
        iconColor: "blue"
      },
      {
        title: "Data Analysis Dashboard",
        description: "Build an interactive dashboard using Python and Streamlit to visualize and analyze real-world datasets with machine learning insights.",
        category: "Data Science",
        difficulty: "intermediate",
        estimatedDays: 5,
        skills: ["Pandas", "Streamlit", "Matplotlib"],
        learningObjectives: ["Master data visualization", "Implement ML algorithms", "Build interactive dashboards"],
        prerequisites: ["Python Basics", "Statistics Knowledge"],
        iconType: "python",
        iconColor: "green"
      },
      {
        title: "Mobile Weather App",
        description: "Develop a cross-platform mobile weather application with real-time data, location services, and beautiful animations.",
        category: "Mobile",
        difficulty: "beginner",
        estimatedDays: 4,
        skills: ["React Native", "API Integration", "Geolocation"],
        learningObjectives: ["Learn mobile development", "Work with APIs", "Implement location services"],
        prerequisites: ["JavaScript Basics", "React Knowledge"],
        iconType: "mobile",
        iconColor: "purple"
      },
      {
        title: "E-commerce API",
        description: "Build a RESTful API for an e-commerce platform with authentication, product management, and order processing.",
        category: "Backend",
        difficulty: "intermediate",
        estimatedDays: 6,
        skills: ["Node.js", "Express", "MongoDB", "JWT"],
        learningObjectives: ["Design RESTful APIs", "Implement authentication", "Database modeling"],
        prerequisites: ["JavaScript ES6+", "Database Basics"],
        iconType: "server",
        iconColor: "orange"
      },
      {
        title: "Machine Learning Classifier",
        description: "Create a machine learning model to classify images or text data with proper preprocessing and evaluation metrics.",
        category: "AI/ML",
        difficulty: "advanced",
        estimatedDays: 7,
        skills: ["TensorFlow", "Scikit-learn", "Data Preprocessing"],
        learningObjectives: ["Understand ML pipelines", "Implement classification models", "Evaluate model performance"],
        prerequisites: ["Python", "Statistics", "Linear Algebra"],
        iconType: "brain",
        iconColor: "indigo"
      }
    ];

    sampleProjects.forEach(project => {
      this.createProject(project);
    });
  }

  private initializeDemoUser() {
    // Create demo user for the application
    const demoUser: User = {
      id: "demo-user-id",
      username: "demo_user",
      password: "demo123",
      name: "Demo User", 
      email: "demo@example.com",
      skillLevel: 2,
      learningGoals: ["Frontend Development", "JavaScript", "React"],
      completedAssessment: false,
      createdAt: new Date()
    };
    
    this.users.set("demo-user-id", demoUser);
  }

  // Users
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id,
      skillLevel: insertUser.skillLevel ?? 1,
      learningGoals: insertUser.learningGoals ?? [],
      completedAssessment: insertUser.completedAssessment ?? false,
      createdAt: new Date()
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser = { ...user, ...updates };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  // Projects
  async getAllProjects(): Promise<Project[]> {
    return Array.from(this.projects.values());
  }

  async getProject(id: string): Promise<Project | undefined> {
    return this.projects.get(id);
  }

  async createProject(insertProject: InsertProject): Promise<Project> {
    const id = randomUUID();
    const project: Project = { 
      ...insertProject, 
      id,
      prerequisites: insertProject.prerequisites ?? []
    };
    this.projects.set(id, project);
    return project;
  }

  // User Projects
  async getUserProjects(userId: string): Promise<UserProject[]> {
    return Array.from(this.userProjects.values()).filter(up => up.userId === userId);
  }

  async getUserProject(userId: string, projectId: string): Promise<UserProject | undefined> {
    return Array.from(this.userProjects.values()).find(up => 
      up.userId === userId && up.projectId === projectId
    );
  }

  async createUserProject(insertUserProject: InsertUserProject): Promise<UserProject> {
    const id = randomUUID();
    const userProject: UserProject = { 
      ...insertUserProject, 
      id,
      status: insertUserProject.status ?? "not_started",
      progress: insertUserProject.progress ?? 0,
      startedAt: insertUserProject.startedAt ?? null,
      completedAt: insertUserProject.completedAt ?? null,
      createdAt: new Date()
    };
    this.userProjects.set(id, userProject);
    return userProject;
  }

  async updateUserProject(id: string, updates: Partial<UserProject>): Promise<UserProject | undefined> {
    const userProject = this.userProjects.get(id);
    if (!userProject) return undefined;
    
    const updatedUserProject = { ...userProject, ...updates };
    this.userProjects.set(id, updatedUserProject);
    return updatedUserProject;
  }

  // Skill Assessments
  async getUserSkillAssessments(userId: string): Promise<SkillAssessment[]> {
    return Array.from(this.skillAssessments.values()).filter(sa => sa.userId === userId);
  }

  async createSkillAssessment(insertAssessment: InsertSkillAssessment): Promise<SkillAssessment> {
    const id = randomUUID();
    const assessment: SkillAssessment = { 
      ...insertAssessment, 
      id,
      confidence: insertAssessment.confidence ?? null,
      createdAt: new Date()
    };
    this.skillAssessments.set(id, assessment);
    return assessment;
  }

  // Recommendations
  async getUserRecommendations(userId: string): Promise<Recommendation[]> {
    return Array.from(this.recommendations.values()).filter(r => r.userId === userId);
  }

  async createRecommendation(insertRecommendation: InsertRecommendation): Promise<Recommendation> {
    const id = randomUUID();
    const recommendation: Recommendation = { 
      ...insertRecommendation, 
      id,
      reasoning: insertRecommendation.reasoning ?? null,
      createdAt: new Date()
    };
    this.recommendations.set(id, recommendation);
    return recommendation;
  }

  async clearUserRecommendations(userId: string): Promise<void> {
    const userRecommendations = Array.from(this.recommendations.entries())
      .filter(([_, rec]) => rec.userId === userId);
    
    userRecommendations.forEach(([id]) => {
      this.recommendations.delete(id);
    });
  }
}

export const storage = new MemStorage();
