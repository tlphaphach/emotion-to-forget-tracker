import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type {
  AddAllowedUserRecord,
  CreatePraiseRecord,
  CreateUpsetEventRecord,
  DataRepository,
  UpdateEventReviewRecord,
} from "@/lib/data/repository";
import {
  compareActivePraiseDeliveryOrder,
  type ActivePraiseQueue,
  type AllowedUser,
  type Praise,
  type UpsetEvent,
} from "@/lib/types";

interface DevStoreData {
  allowedUsers: AllowedUser[];
  events: UpsetEvent[];
  praises: Praise[];
}

const DEFAULT_STORE_PATH = path.join(process.cwd(), ".local-dev-store.json");

export function createSeedDevStore(): DevStoreData {
  const now = new Date();
  const baseYear = now.getFullYear();
  const baseMonth = now.getMonth();

  const makeIso = (
    yearOffset: number,
    monthOffset: number,
    day: number,
    hour: number,
    minute = 15
  ) => {
    const dt = new Date(
      baseYear + yearOffset,
      baseMonth + monthOffset,
      day,
      hour,
      minute,
      0,
      0
    );
    return dt.toISOString();
  };

  const recentDaysAgo = (daysAgo: number, hour: number, minute = 20) => {
    const dt = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() - daysAgo,
      hour,
      minute,
      0,
      0
    );
    return dt.toISOString();
  };

  const allowedUsers: AllowedUser[] = [
    {
      id: "dev-allowed-admin",
      email: "husband@example.com",
      role: "admin",
      displayName: "Chồng Yêu",
      isActive: true,
      addedByEmail: "seed",
      createdAt: makeIso(-2, 0, 1, 9, 0),
      updatedAt: makeIso(-2, 0, 1, 9, 0),
    },
    {
      id: "dev-allowed-wife",
      email: "wife@example.com",
      role: "user",
      displayName: "Vợ Yêu",
      isActive: true,
      addedByEmail: "husband@example.com",
      createdAt: makeIso(-2, 0, 2, 9, 0),
      updatedAt: makeIso(-2, 0, 2, 9, 0),
    },
  ];

  const events: UpsetEvent[] = [
    // Current week & month (December 2026)
    {
      id: "ev-01",
      userId: "dev-user-id",
      userEmail: "wife@example.com",
      occurredAt: recentDaysAgo(0, 10, 30),
      whoUpset: "Chồng yêu",
      description: "Quên không cất tất vào giỏ giặt lần thứ 2 trong tuần!",
      emotion: "little_upset",
      reviewStatus: "unreviewed",
      adminNote: null,
      reviewedAt: null,
      createdAt: recentDaysAgo(0, 10, 31),
    },
    {
      id: "ev-02",
      userId: "dev-user-id",
      userEmail: "wife@example.com",
      occurredAt: recentDaysAgo(1, 18, 45),
      whoUpset: "Kẹt xe",
      description: "Đứng chờ đèn đỏ 20 phút dưới trời mưa phùn.",
      emotion: "angry",
      reviewStatus: "forgotten",
      adminNote: "Tối ăn lẩu xong cười tít mắt, quên sạch luôn!",
      reviewedAt: recentDaysAgo(0, 8, 10),
      createdAt: recentDaysAgo(1, 18, 46),
    },
    {
      id: "ev-03",
      userId: "dev-user-id",
      userEmail: "wife@example.com",
      occurredAt: recentDaysAgo(2, 14, 10),
      whoUpset: "Sếp",
      description: "Gửi thêm task gấp ngay trước giờ tan làm.",
      emotion: "mad",
      reviewStatus: "still_remembers",
      adminNote: "Cuối tuần đi mua sắm xả stress cho vợ.",
      reviewedAt: recentDaysAgo(1, 21, 0),
      createdAt: recentDaysAgo(2, 14, 12),
    },
    {
      id: "ev-04",
      userId: "dev-user-id",
      userEmail: "wife@example.com",
      occurredAt: recentDaysAgo(4, 11, 20),
      whoUpset: "Đồng nghiệp",
      description: null,
      emotion: "just_saying",
      reviewStatus: "forgotten",
      adminNote: "Hỏi lại sáng nay nàng nói chẳng nhớ chuyện gì.",
      reviewedAt: recentDaysAgo(2, 9, 0),
      createdAt: recentDaysAgo(4, 11, 21),
    },
    {
      id: "ev-05",
      userId: "dev-user-id",
      userEmail: "wife@example.com",
      occurredAt: makeIso(0, 0, 12, 21, 15),
      whoUpset: "chồng yêu",
      description: "Hứa xem phim cùng nhưng lại ngủ gật mất tiêu.",
      emotion: "sad",
      reviewStatus: "forgotten",
      adminNote: "Sáng hôm sau bù ly trà sữa full topping, tha lỗi ngay!",
      reviewedAt: makeIso(0, 0, 14, 19, 0),
      createdAt: makeIso(0, 0, 12, 21, 20),
    },
    {
      id: "ev-06",
      userId: "dev-user-id",
      userEmail: "wife@example.com",
      occurredAt: makeIso(0, 0, 6, 16, 40),
      whoUpset: "Quán trà sữa",
      description: "Giao nhầm không có trân châu trắng...",
      emotion: "crying",
      reviewStatus: "forgotten",
      adminNote: "Tự đi mua lại ly mới giao tận bàn!",
      reviewedAt: makeIso(0, 0, 9, 20, 0),
      createdAt: makeIso(0, 0, 6, 16, 41),
    },
    {
      id: "ev-07",
      userId: "dev-user-id",
      userEmail: "wife@example.com",
      occurredAt: makeIso(0, 0, 3, 9, 15),
      whoUpset: "Sếp",
      description: "Dời lịch họp tới lui 4 lần trong buổi sáng.",
      emotion: "angry",
      reviewStatus: "unreviewed",
      adminNote: null,
      reviewedAt: null,
      createdAt: makeIso(0, 0, 3, 9, 16),
    },
    // Earlier months this year
    {
      id: "ev-08",
      userId: "dev-user-id",
      userEmail: "wife@example.com",
      occurredAt: makeIso(0, -1, 18, 15, 30),
      whoUpset: "Shipper",
      description: "Gọi 1 cuộc rồi báo khách không nghe máy.",
      emotion: "mad",
      reviewStatus: "forgotten",
      adminNote: "Đã quên hẳn sau 2 ngày.",
      reviewedAt: makeIso(0, -1, 21, 20, 0),
      createdAt: makeIso(0, -1, 18, 15, 31),
    },
    {
      id: "ev-09",
      userId: "dev-user-id",
      userEmail: "wife@example.com",
      occurredAt: makeIso(0, -2, 8, 20, 0),
      whoUpset: "Chồng yêu",
      description: "Lỡ khen món ăn ngoài hàng hơi quá lời.",
      emotion: "little_upset",
      reviewStatus: "still_remembers",
      adminNote: "Bài học đắt giá — vợ nấu vẫn số 1!",
      reviewedAt: makeIso(0, -1, 2, 10, 0),
      createdAt: makeIso(0, -2, 8, 20, 1),
    },
    {
      id: "ev-10",
      userId: "dev-user-id",
      userEmail: "wife@example.com",
      occurredAt: makeIso(0, -3, 14, 17, 10),
      whoUpset: "Đồng nghiệp",
      description: "Trễ deadline gửi slide làm cả nhóm phải đợi.",
      emotion: "angry",
      reviewStatus: "forgotten",
      adminNote: "Qua dự án đó là quên ngay.",
      reviewedAt: makeIso(0, -2, 14, 19, 0),
      createdAt: makeIso(0, -3, 14, 17, 11),
    },
    {
      id: "ev-11",
      userId: "dev-user-id",
      userEmail: "wife@example.com",
      occurredAt: makeIso(0, -5, 22, 13, 0),
      whoUpset: "Phim Hàn Quốc",
      description: "Tập cuối buồn quá khóc hết hộp khăn giấy.",
      emotion: "crying",
      reviewStatus: "forgotten",
      adminNote: "Đáng yêu xỉu!",
      reviewedAt: makeIso(0, -4, 10, 9, 0),
      createdAt: makeIso(0, -5, 22, 13, 5),
    },
    {
      id: "ev-12",
      userId: "dev-user-id",
      userEmail: "wife@example.com",
      occurredAt: makeIso(0, -7, 10, 8, 30),
      whoUpset: "Kẹt xe",
      description: "Trời nắng gắt mà bị kẹt ngay ngã tư.",
      emotion: "just_saying",
      reviewStatus: "forgotten",
      adminNote: null,
      reviewedAt: makeIso(0, -6, 10, 9, 0),
      createdAt: makeIso(0, -7, 10, 8, 31),
    },
    // Previous years for Decade view
    {
      id: "ev-13",
      userId: "dev-user-id",
      userEmail: "wife@example.com",
      occurredAt: makeIso(-1, -1, 15, 19, 0),
      whoUpset: "Chồng yêu",
      description: "Chụp ảnh sinh nhật hơi bị rung tay.",
      emotion: "little_upset",
      reviewStatus: "forgotten",
      adminNote: "Năm ngoái có nhắc lại, giờ cười xòa!",
      reviewedAt: makeIso(-1, 0, 15, 10, 0),
      createdAt: makeIso(-1, -1, 15, 19, 2),
    },
    {
      id: "ev-14",
      userId: "dev-user-id",
      userEmail: "wife@example.com",
      occurredAt: makeIso(-1, -4, 5, 15, 0),
      whoUpset: "Sếp",
      description: "Họp kéo dài qua giờ ăn trưa.",
      emotion: "sad",
      reviewStatus: "forgotten",
      adminNote: "Đã quên sạch.",
      reviewedAt: makeIso(-1, -3, 10, 11, 0),
      createdAt: makeIso(-1, -4, 5, 15, 3),
    },
    {
      id: "ev-15",
      userId: "dev-user-id",
      userEmail: "wife@example.com",
      occurredAt: makeIso(-2, -2, 20, 21, 0),
      whoUpset: "Chồng yêu",
      description: "Quên mua kem bơ trên đường về.",
      emotion: "mad",
      reviewStatus: "still_remembers",
      adminNote: "Vẫn hay lôi ra trêu chồng mỗi mùa hè!",
      reviewedAt: makeIso(-1, -6, 1, 9, 0),
      createdAt: makeIso(-2, -2, 20, 21, 1),
    },
    {
      id: "ev-16",
      userId: "dev-user-id",
      userEmail: "wife@example.com",
      occurredAt: makeIso(-3, 0, 9, 12, 15),
      whoUpset: "Thời tiết",
      description: "Vừa rửa xe xong thì trời đổ mưa rào.",
      emotion: "just_saying",
      reviewStatus: "forgotten",
      adminNote: "Cười cả buổi tối.",
      reviewedAt: makeIso(-3, 1, 9, 12, 15),
      createdAt: makeIso(-3, 0, 9, 12, 16),
    },
  ];

  const praises: Praise[] = [
    {
      id: "pr-active-01",
      targetEmail: "wife@example.com",
      createdByEmail: "husband@example.com",
      message:
        "Vợ yêu của anh giỏi nhất quả đất! Cảm ơn em vì lúc nào cũng làm cả nhà rực rỡ như tranh Pop-Art. Tối nay anh bao trà sữa + món em thích nha!",
      badgeStyle: "hearts",
      firstOpenedAt: null,
      consumedAt: null,
      createdAt: new Date(now.getTime() - 2 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: "pr-active-02",
      targetEmail: "wife@example.com",
      createdByEmail: "husband@example.com",
      message:
        "Thêm một tấm thiệp bất ngờ nữa nè: cảm ơn vợ luôn kiên nhẫn, ấm áp và cười thật xinh mỗi ngày nhé!",
      badgeStyle: "bouquet",
      firstOpenedAt: null,
      consumedAt: null,
      createdAt: new Date(now.getTime() - 60 * 60 * 1000).toISOString(),
    },
    {
      id: "pr-hist-01",
      targetEmail: "wife@example.com",
      createdByEmail: "husband@example.com",
      message: "Hôm nay em cười xinh lắm luôn đó, cả ngày anh làm việc vui hơn hẳn!",
      badgeStyle: "superstar",
      firstOpenedAt: recentDaysAgo(6, 19, 12),
      consumedAt: recentDaysAgo(6, 19, 15),
      createdAt: recentDaysAgo(6, 18, 50),
    },
    {
      id: "pr-hist-02",
      targetEmail: "wife@example.com",
      createdByEmail: "husband@example.com",
      message: "Cảm ơn công chúa đã kiên nhẫn với ông chồng hay quên này nhé!",
      badgeStyle: "crown",
      firstOpenedAt: makeIso(0, -1, 10, 20, 0),
      consumedAt: makeIso(0, -1, 10, 20, 3),
      createdAt: makeIso(0, -1, 10, 19, 30),
    },
  ];

  return { allowedUsers, events, praises };
}

export class DevFileRepository implements DataRepository {
  private readonly filePath: string;

  constructor(filePath: string = DEFAULT_STORE_PATH) {
    this.filePath = filePath;
  }

  private read(): DevStoreData {
    try {
      if (fs.existsSync(this.filePath)) {
        const raw = fs.readFileSync(this.filePath, "utf8");
        const parsed = JSON.parse(raw) as DevStoreData;
        if (
          Array.isArray(parsed.allowedUsers) &&
          Array.isArray(parsed.events) &&
          Array.isArray(parsed.praises)
        ) {
          return parsed;
        }
      }
    } catch {
      // Re-seed if file is missing or unreadable in local dev.
    }
    const seed = createSeedDevStore();
    this.write(seed);
    return seed;
  }

  private write(data: DevStoreData): void {
    fs.writeFileSync(this.filePath, JSON.stringify(data, null, 2), "utf8");
  }

  async createUpsetEvent(record: CreateUpsetEventRecord): Promise<void> {
    const store = this.read();
    store.events.unshift({
      id: crypto.randomUUID(),
      userId: record.userId,
      userEmail: record.userEmail.trim().toLowerCase(),
      occurredAt: record.occurredAt,
      whoUpset: record.whoUpset,
      description: record.description,
      emotion: record.emotion,
      reviewStatus: "unreviewed",
      adminNote: null,
      reviewedAt: null,
      createdAt: new Date().toISOString(),
    });
    this.write(store);
  }

  async getActivePraiseQueueForUser(
    userEmail: string
  ): Promise<ActivePraiseQueue> {
    const store = this.read();
    const target = userEmail.trim().toLowerCase();
    const active = store.praises
      .filter(
        (p) => p.targetEmail.toLowerCase() === target && p.consumedAt === null
      )
      .sort(compareActivePraiseDeliveryOrder);
    if (active.length === 0) {
      return { nextPraise: null, waitingCount: 0 };
    }
    const head = active[0];
    return {
      nextPraise: {
        id: head.id,
        message: head.message,
        badgeStyle: head.badgeStyle,
        firstOpenedAt: head.firstOpenedAt,
        createdAt: head.createdAt,
      },
      waitingCount: active.length,
    };
  }

  async markPraiseOpened(userEmail: string, praiseId: string): Promise<boolean> {
    const store = this.read();
    const target = userEmail.trim().toLowerCase();
    const found = store.praises.find(
      (p) =>
        p.id === praiseId &&
        p.targetEmail.toLowerCase() === target &&
        p.consumedAt === null
    );
    if (!found) return false;
    if (!found.firstOpenedAt) {
      found.firstOpenedAt = new Date().toISOString();
      this.write(store);
    }
    return true;
  }

  async consumePraise(userEmail: string, praiseId: string): Promise<boolean> {
    const store = this.read();
    const target = userEmail.trim().toLowerCase();
    const found = store.praises.find(
      (p) =>
        p.id === praiseId &&
        p.targetEmail.toLowerCase() === target &&
        p.consumedAt === null
    );
    if (!found) return false;
    const nowIso = new Date().toISOString();
    found.firstOpenedAt = found.firstOpenedAt ?? nowIso;
    found.consumedAt = nowIso;
    this.write(store);
    return true;
  }

  async listEvents(): Promise<UpsetEvent[]> {
    const store = this.read();
    return [...store.events].sort(
      (a, b) => Date.parse(b.occurredAt) - Date.parse(a.occurredAt)
    );
  }

  async updateEventReview(
    record: UpdateEventReviewRecord
  ): Promise<UpsetEvent | null> {
    const store = this.read();
    const found = store.events.find((e) => e.id === record.eventId);
    if (!found) return null;
    found.reviewStatus = record.reviewStatus;
    found.adminNote = record.adminNote;
    found.reviewedAt =
      record.reviewStatus === "unreviewed" ? null : new Date().toISOString();
    this.write(store);
    return { ...found };
  }

  async listPraises(): Promise<Praise[]> {
    const store = this.read();
    return [...store.praises].sort(
      (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)
    );
  }

  async createPraise(record: CreatePraiseRecord): Promise<Praise> {
    const store = this.read();
    const target = record.targetEmail.trim().toLowerCase();
    const created: Praise = {
      id: crypto.randomUUID(),
      targetEmail: target,
      createdByEmail: record.createdByEmail.trim().toLowerCase(),
      message: record.message,
      badgeStyle: record.badgeStyle,
      firstOpenedAt: null,
      consumedAt: null,
      createdAt: new Date().toISOString(),
    };
    store.praises.unshift(created);
    this.write(store);
    return { ...created };
  }

  async listAllowedUsers(): Promise<AllowedUser[]> {
    const store = this.read();
    return [...store.allowedUsers];
  }

  async addAllowedUser(record: AddAllowedUserRecord): Promise<AllowedUser> {
    const store = this.read();
    const normalizedEmail = record.email.trim().toLowerCase();
    if (
      store.allowedUsers.some((u) => u.email.toLowerCase() === normalizedEmail)
    ) {
      throw new Error("duplicate_email");
    }
    const nowIso = new Date().toISOString();
    const created: AllowedUser = {
      id: crypto.randomUUID(),
      email: normalizedEmail,
      role: "user",
      displayName: record.displayName.trim(),
      isActive: true,
      addedByEmail: record.addedByEmail.trim().toLowerCase(),
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    store.allowedUsers.push(created);
    this.write(store);
    return created;
  }

  async updateAllowedUserDisplayName(
    userId: string,
    displayName: string
  ): Promise<AllowedUser | null> {
    const store = this.read();
    const found = store.allowedUsers.find((u) => u.id === userId);
    if (!found) return null;
    found.displayName = displayName.trim();
    found.updatedAt = new Date().toISOString();
    this.write(store);
    return { ...found };
  }

  async toggleAllowedUserActive(
    userId: string,
    isActive: boolean,
    actingAdminEmail: string
  ): Promise<AllowedUser | null> {
    const store = this.read();
    const found = store.allowedUsers.find((u) => u.id === userId);
    if (!found) return null;
    if (
      found.email.toLowerCase() === actingAdminEmail.trim().toLowerCase() &&
      !isActive
    ) {
      throw new Error("cannot_disable_self");
    }
    found.isActive = isActive;
    found.updatedAt = new Date().toISOString();
    this.write(store);
    return { ...found };
  }
}
