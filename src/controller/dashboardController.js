const User = require("../model/user/userModel");
const Student = require("../model/user/studentModel");
const Parent = require("../model/user/parentModel");
const Teacher = require("../model/user/teacherModel");
const Counselor = require("../model/user/counselorModel");
const ParentStudent = require("../model/user/parentStudentModel");
const TeacherStudent = require("../model/user/teacherStudentModel");
const CounselorStudent = require("../model/user/counselorStudentModel");
const Career = require("../model/career/careerModel");
const College = require("../model/college/collegeModel");
const GovernmentExam = require("../model/exam/governmentExamModel");
const Resource = require("../model/resource/resourceModel");
const AIRecommendation = require("../model/ai/aiRecommendationModel");
const Assessment = require("../model/assessment/assessmentModel");
const AssessmentResult = require("../model/assessment/assessmentResultModel");
const StudentProgress = require("../model/core/studentProgressModel");
const StudentCourseProgress = require("../model/core/studentCourseProgressModel");
const StudentRoadmapProgress = require("../model/core/studentRoadmapProgressModel");
const StudentInterest = require("../model/core/studentInterestModel");
const SavedCareer = require("../model/career/savedCareerModel");
const Notification = require("../model/core/notificationModel");
const {
  DashboardTask,
  CounselingSession
} = require("../model/core/dashboardRecordModel");

const MONTH_LABELS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec"
];

exports.getAdminDashboard = async (req, res) => {
  try {
    const [
      totalStudents,
      totalCareers,
      totalColleges,
      totalExams,
      activeUsers,
      totalResources,
      aiRecommendations,
      recentUsers,
      monthlyGrowthRaw,
      interestRaw
    ] = await Promise.all([
      User.countDocuments({ role: "student" }),
      Career.countDocuments({ isActive: true }),
      College.countDocuments({ isActive: true }),
      GovernmentExam.countDocuments({ isActive: true }),
      User.countDocuments({ isActive: true }),
      Resource.countDocuments({ isActive: true }),
      AIRecommendation.countDocuments(),
      User.find()
        .select("firstName lastName role isActive createdAt")
        .sort({ createdAt: -1 })
        .limit(6)
        .lean(),
      User.aggregate([
        { $match: { role: "student" } },
        {
          $group: {
            _id: { $month: "$createdAt" },
            count: { $sum: 1 }
          }
        },
        { $sort: { _id: 1 } }
      ]),
      StudentInterest.aggregate([
        { $unwind: "$interests" },
        {
          $group: {
            _id: { $ifNull: ["$interests.category", "$interests.name"] },
            count: { $sum: 1 }
          }
        },
        { $sort: { count: -1 } },
        { $limit: 5 }
      ])
    ]);

    const growthMap = new Map(
      monthlyGrowthRaw.map((item) => [item._id, item.count])
    );
    const studentsGrowth = MONTH_LABELS.map((month, idx) => ({
      month,
      students: growthMap.get(idx + 1) || 0
    }));

    const totalInterestVotes = interestRaw.reduce(
      (sum, item) => sum + item.count,
      0
    );
    const studentsByInterest = interestRaw.map((item) => ({
      name: item._id || "General",
      value: item.count,
      percentage:
        totalInterestVotes > 0
          ? Math.round((item.count / totalInterestVotes) * 100)
          : 0
    }));

    return res.json({
      success: true,
      data: {
        stats: {
          totalStudents,
          totalCareers,
          totalColleges,
          totalExams
        },
        systemOverview: {
          activeUsers,
          totalResources,
          aiRecommendations
        },
        studentsGrowth,
        studentsByInterest,
        recentRegistrations: recentUsers.map((u) => ({
          id: u._id,
          name: `${u.firstName} ${u.lastName || ""}`.trim(),
          role: u.role,
          registeredOn: u.createdAt,
          status: u.isActive ? "Active" : "Inactive"
        }))
      }
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.getStudentDashboard = async (req, res) => {
  try {
    const userId = req.user.id;
    const studentProfile = await Student.findOne({ userId }).lean();
    const studentProfileId = studentProfile?._id;

    const [
      assessmentsCompleted,
      roadmapProgressList,
      courseProgressList,
      savedCareersCount,
      recommendations,
      notifications,
      tasks,
      latestResults
    ] = await Promise.all([
      AssessmentResult.countDocuments({ studentId: userId }),
      studentProfileId
        ? StudentRoadmapProgress.find({ student: studentProfileId })
            .populate("careerRoadmap", "title duration")
            .lean()
        : Promise.resolve([]),
      studentProfileId
        ? StudentCourseProgress.find({ student: studentProfileId })
            .populate("course", "courseName duration")
            .sort({ updatedAt: -1 })
            .limit(4)
            .lean()
        : Promise.resolve([]),
      studentProfileId
        ? SavedCareer.countDocuments({
            student: studentProfileId,
            isActive: true
          })
        : Promise.resolve(0),
      studentProfileId
        ? AIRecommendation.find({ student: studentProfileId })
            .sort({ createdAt: -1 })
            .limit(3)
            .lean()
        : Career.find({ isActive: true, isFeatured: true })
            .select("careerName careerCode shortDescription")
            .limit(3)
            .lean(),
      studentProfileId
        ? Notification.find({ student: studentProfileId, isActive: true })
            .sort({ createdAt: -1 })
            .limit(4)
            .lean()
        : Promise.resolve([]),
      DashboardTask.find({ ownerUser: userId, ownerRole: "student" })
        .sort({ dueDate: 1, createdAt: -1 })
        .limit(5)
        .lean(),
      AssessmentResult.find({ studentId: userId })
        .populate("assessment", "title")
        .sort({ createdAt: -1 })
        .limit(3)
        .lean()
    ]);

    const careerProgressList = studentProfileId
      ? await StudentProgress.find({ student: studentProfileId })
          .populate("career", "careerName")
          .lean()
      : [];

    const allPercentages = [
      ...roadmapProgressList.map((r) => r.progressPercentage || 0),
      ...courseProgressList.map((c) => c.progressPercentage || 0),
      ...careerProgressList.map((p) => p.progressPercentage || 0)
    ];

    const overallProgress =
      allPercentages.length > 0
        ? Math.round(
            allPercentages.reduce((sum, val) => sum + val, 0) /
              allPercentages.length
          )
        : 0;

    return res.json({
      success: true,
      data: {
        student: {
          name:
            studentProfile?.fullName ||
            `${req.user.email || "Student"}`.split("@")[0],
          grade: studentProfile?.currentClass || "10th / 11th Grade"
        },
        stats: {
          roadmapsInProgress:
            roadmapProgressList.length + careerProgressList.length,
          assessmentsCompleted,
          coursesEnrolled: courseProgressList.length,
          savedCareers: savedCareersCount
        },
        overallProgress,
        recommendedCareers: recommendations.map((item) => ({
          id: item._id,
          title:
            item.recommendedCareers?.[0]?.title ||
            item.careerName ||
            item.title ||
            "Career Match",
          subtitle:
            item.recommendedStream ||
            item.shortDescription ||
            item.careerCode ||
            "Explore pathway"
        })),
        continueLearning: courseProgressList.map((c) => ({
          id: c._id,
          title: c.course?.courseName || "Course Module",
          progress: c.progressPercentage || 0
        })),
        upcomingTasks: tasks,
        latestNotifications: notifications,
        recentResults: latestResults
      }
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.getParentDashboard = async (req, res) => {
  try {
    const parentProfile = await Parent.findOne({ userId: req.user.id }).lean();
    const links = parentProfile
      ? await ParentStudent.find({
          parentId: parentProfile._id,
          isActive: true
        })
          .populate({
            path: "studentId",
            populate: { path: "userId", select: "firstName lastName email" }
          })
          .lean()
      : [];

    const children = await Promise.all(
      links.map(async (link) => {
        const student = link.studentId;
        if (!student) return null;
        const [progressRows, recentResults, notifications] = await Promise.all([
          StudentProgress.find({ student: student._id }).lean(),
          student.userId?._id
            ? AssessmentResult.find({ studentId: student.userId._id })
                .populate("assessment", "title")
                .sort({ createdAt: -1 })
                .limit(3)
                .lean()
            : Promise.resolve([]),
          Notification.find({ student: student._id, isActive: true })
            .sort({ createdAt: -1 })
            .limit(3)
            .lean()
        ]);

        const avgProgress =
          progressRows.length > 0
            ? Math.round(
                progressRows.reduce(
                  (sum, row) => sum + (row.progressPercentage || 0),
                  0
                ) / progressRows.length
              )
            : 0;

        const displayName = student.userId
          ? `${student.userId.firstName} ${student.userId.lastName || ""}`.trim()
          : student.fullName || "Student";

        return {
          id: student._id,
          name: displayName,
          grade: student.currentClass || "10th Grade",
          relationship: link.relationship,
          overallProgress: avgProgress,
          recentResults,
          notifications
        };
      })
    );

    const validChildren = children.filter(Boolean);
    const recentActivity = validChildren.flatMap((child) =>
      (child.recentResults || []).map((resItem) => ({
        id: resItem._id,
        childName: child.name,
        title: `${child.name} completed ${resItem.assessment?.title || "Assessment"} (${resItem.percentage}%)`,
        date: resItem.createdAt
      }))
    );

    const importantNotifications = validChildren.flatMap(
      (child) => child.notifications || []
    );

    return res.json({
      success: true,
      data: {
        children: validChildren,
        recentActivity: recentActivity.slice(0, 6),
        importantNotifications: importantNotifications.slice(0, 5)
      }
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.getTeacherDashboard = async (req, res) => {
  try {
    const teacherProfile = await Teacher.findOne({
      userId: req.user.id
    }).lean();
    const [links, tasks, assessmentsCount] = await Promise.all([
      teacherProfile
        ? TeacherStudent.find({
            teacherId: teacherProfile._id,
            isActive: true
          })
            .populate({
              path: "studentId",
              populate: { path: "userId", select: "firstName lastName email" }
            })
            .lean()
        : Promise.resolve([]),
      DashboardTask.find({ ownerUser: req.user.id, ownerRole: "teacher" })
        .sort({ createdAt: -1 })
        .limit(8)
        .lean(),
      Assessment.countDocuments({ isActive: true })
    ]);

    const studentsWithProgress = await Promise.all(
      links.map(async (link) => {
        const student = link.studentId;
        if (!student) return null;
        const progressRows = await StudentProgress.find({
          student: student._id
        }).lean();
        const score =
          progressRows.length > 0
            ? Math.round(
                progressRows.reduce(
                  (sum, r) => sum + (r.progressPercentage || 0),
                  0
                ) / progressRows.length
              )
            : 0;

        return {
          id: student._id,
          name: student.userId
            ? `${student.userId.firstName} ${student.userId.lastName || ""}`.trim()
            : student.fullName || "Student",
          className: student.currentClass || link.subject || "10th",
          progress: score,
          rating: score >= 70 ? "Good" : "Average"
        };
      })
    );

    const validStudents = studentsWithProgress.filter(Boolean);
    const classSet = new Set(validStudents.map((s) => s.className));
    const classOverview = Array.from(classSet).map((cls) => {
      const members = validStudents.filter((s) => s.className === cls);
      const avg =
        members.length > 0
          ? Math.round(
              members.reduce((sum, m) => sum + m.progress, 0) / members.length
            )
          : 0;
      return { className: cls, progress: avg };
    });

    const assignments = tasks.filter((t) => t.taskType === "assignment");
    const upcomingTasks = tasks.filter((t) => t.taskType !== "assignment");

    return res.json({
      success: true,
      data: {
        stats: {
          myClasses: classSet.size,
          myStudents: validStudents.length,
          pendingTasks: tasks.filter((t) => t.status !== "Completed").length,
          assessmentsCreated: assessmentsCount
        },
        classOverview,
        recentAssignments: assignments,
        students: validStudents.slice(0, 6),
        upcomingTasks
      }
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.getCounselorDashboard = async (req, res) => {
  try {
    const counselorProfile = await Counselor.findOne({
      userId: req.user.id
    }).lean();

    const [assignedStudentsCount, sessions] = await Promise.all([
      counselorProfile
        ? CounselorStudent.countDocuments({
            counselorId: counselorProfile._id,
            isActive: true
          })
        : Promise.resolve(0),
      CounselingSession.find({ counselorUser: req.user.id })
        .sort({ scheduledAt: -1 })
        .limit(20)
        .lean()
    ]);

    const concernCounts = sessions.reduce((acc, s) => {
      const key = s.concernCategory || "Others";
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});

    const totalConcerns = Object.values(concernCounts).reduce(
      (sum, count) => sum + count,
      0
    );

    const studentConcerns = Object.entries(concernCounts).map(
      ([name, count]) => ({
        name,
        value: count,
        percentage:
          totalConcerns > 0 ? Math.round((count / totalConcerns) * 100) : 0
      })
    );

    const statusByDay = sessions.reduce((acc, s) => {
      const day = new Date(s.scheduledAt).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short"
      });
      if (!acc[day]) {
        acc[day] = { day, Completed: 0, Scheduled: 0, Cancelled: 0 };
      }
      acc[day][s.sessionStatus] = (acc[day][s.sessionStatus] || 0) + 1;
      return acc;
    }, {});

    return res.json({
      success: true,
      data: {
        stats: {
          assignedStudents: assignedStudentsCount,
          sessionsThisMonth: sessions.length,
          pendingFollowUps: sessions.filter(
            (s) => s.sessionStatus === "Scheduled"
          ).length,
          reportsGenerated: sessions.filter((s) => s.reportGenerated).length
        },
        sessionsOverview: Object.values(statusByDay),
        recentSessions: sessions.slice(0, 5),
        studentConcerns,
        upcomingFollowUps: sessions
          .filter((s) => s.sessionStatus === "Scheduled")
          .slice(0, 5)
      }
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.createDashboardTask = async (req, res) => {
  try {
    const task = await DashboardTask.create({
      ...req.body,
      ownerUser: req.user.id,
      ownerRole: req.user.role
    });
    return res.status(201).json({ success: true, data: task });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
};

exports.toggleDashboardTask = async (req, res) => {
  try {
    const task = await DashboardTask.findOne({
      _id: req.params.id,
      ownerUser: req.user.id
    });
    if (!task) {
      return res
        .status(404)
        .json({ success: false, message: "Task not found" });
    }
    task.status = task.status === "Completed" ? "Pending" : "Completed";
    await task.save();
    return res.json({ success: true, data: task });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
};

exports.createCounselingSession = async (req, res) => {
  try {
    const session = await CounselingSession.create({
      ...req.body,
      counselorUser: req.user.id
    });
    return res.status(201).json({ success: true, data: session });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
};
