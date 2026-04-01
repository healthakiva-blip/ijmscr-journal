import {
  type User, type InsertUser, users,
  type Manuscript, type InsertManuscript, manuscripts,
  type Article, type InsertArticle, articles,
  type EditorialBoardMember, type InsertEditorialBoardMember, editorialBoard,
  type Announcement, type InsertAnnouncement, announcements,
} from "@shared/schema";
import { drizzle } from "drizzle-orm/better-sqlite3";
import Database from "better-sqlite3";
import { eq, desc, like, and, or } from "drizzle-orm";

const sqlite = new Database("data.db");
sqlite.pragma("journal_mode = WAL");

export const db = drizzle(sqlite);

export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Manuscripts
  createManuscript(m: InsertManuscript): Promise<Manuscript>;
  getManuscript(id: number): Promise<Manuscript | undefined>;
  getManuscriptByMsId(manuscriptId: string): Promise<Manuscript | undefined>;
  getAllManuscripts(): Promise<Manuscript[]>;
  updateManuscriptStatus(id: number, status: string): Promise<void>;
  getNextManuscriptNumber(): Promise<number>;

  // Articles
  createArticle(a: InsertArticle): Promise<Article>;
  getAllArticles(): Promise<Article[]>;
  searchArticles(query: string): Promise<Article[]>;

  // Editorial Board
  getEditorialBoard(): Promise<EditorialBoardMember[]>;
  addBoardMember(m: InsertEditorialBoardMember): Promise<EditorialBoardMember>;

  // Announcements
  getActiveAnnouncements(): Promise<Announcement[]>;
  createAnnouncement(a: InsertAnnouncement): Promise<Announcement>;
}

export class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: number): Promise<User | undefined> {
    return db.select().from(users).where(eq(users.id, id)).get();
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return db.select().from(users).where(eq(users.username, username)).get();
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    return db.insert(users).values(insertUser).returning().get();
  }

  // Manuscripts
  async createManuscript(m: InsertManuscript): Promise<Manuscript> {
    return db.insert(manuscripts).values(m).returning().get();
  }

  async getManuscript(id: number): Promise<Manuscript | undefined> {
    return db.select().from(manuscripts).where(eq(manuscripts.id, id)).get();
  }

  async getManuscriptByMsId(manuscriptId: string): Promise<Manuscript | undefined> {
    return db.select().from(manuscripts).where(eq(manuscripts.manuscriptId, manuscriptId)).get();
  }

  async getAllManuscripts(): Promise<Manuscript[]> {
    return db.select().from(manuscripts).orderBy(desc(manuscripts.id)).all();
  }

  async updateManuscriptStatus(id: number, status: string): Promise<void> {
    db.update(manuscripts)
      .set({ status, updatedAt: new Date().toISOString() })
      .where(eq(manuscripts.id, id))
      .run();
  }

  async getNextManuscriptNumber(): Promise<number> {
    const all = db.select().from(manuscripts).all();
    return all.length + 1;
  }

  // Articles
  async createArticle(a: InsertArticle): Promise<Article> {
    return db.insert(articles).values(a).returning().get();
  }

  async getAllArticles(): Promise<Article[]> {
    return db.select().from(articles).orderBy(desc(articles.id)).all();
  }

  async searchArticles(query: string): Promise<Article[]> {
    const pattern = `%${query}%`;
    return db.select().from(articles)
      .where(
        or(
          like(articles.title, pattern),
          like(articles.authors, pattern),
          like(articles.keywords, pattern),
          like(articles.specialty, pattern)
        )
      )
      .orderBy(desc(articles.id))
      .all();
  }

  // Editorial Board
  async getEditorialBoard(): Promise<EditorialBoardMember[]> {
    return db.select().from(editorialBoard).orderBy(editorialBoard.sortOrder).all();
  }

  async addBoardMember(m: InsertEditorialBoardMember): Promise<EditorialBoardMember> {
    return db.insert(editorialBoard).values(m).returning().get();
  }

  // Announcements
  async getActiveAnnouncements(): Promise<Announcement[]> {
    return db.select().from(announcements)
      .where(eq(announcements.isActive, 1))
      .orderBy(desc(announcements.id))
      .all();
  }

  async createAnnouncement(a: InsertAnnouncement): Promise<Announcement> {
    return db.insert(announcements).values(a).returning().get();
  }
}

export const storage = new DatabaseStorage();
