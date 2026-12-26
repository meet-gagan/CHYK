import Thought from '../models/Thought.js';
import User from '../models/User.js';
import MarathonUser from '../models/MarathonUser.js';
import SubAdmin from '../models/SubAdmin.js';

const VALID_COLORS = ['sky', 'yellow', 'coral', 'mint', 'lavender', 'peach', 'cream'];

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const formatMarathonAuthor = (mu) => ({
  _id: mu._id,
  fullName: mu.full_name,
  full_name: mu.full_name,
  email: mu.email,
  phone: mu.phone,
  profession: mu.profession || '',
  role: 'marathon_user',
});

export const createThought = async (req, res) => {
  try {
    const actor = req.marathonUser || req.user;
    if (!actor || !actor._id) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please sign in to your Mini-Marathon account to share your thoughts.',
        errorCode: 'AUTH_REQUIRED',
      });
    }

    let { content, color } = req.body;

    if (!content || typeof content !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Please provide your thought content.',
        errorCode: 'CONTENT_REQUIRED',
      });
    }

    const trimmedContent = content.trim();

    if (trimmedContent.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Your thought cannot be empty or contain only whitespace.',
        errorCode: 'CONTENT_EMPTY',
      });
    }

    if (trimmedContent.length < 3) {
      return res.status(400).json({
        success: false,
        message: 'Please write at least a few words (minimum 3 characters).',
        errorCode: 'CONTENT_TOO_SHORT',
      });
    }

    if (trimmedContent.length > 2000) {
      return res.status(400).json({
        success: false,
        message: 'Your thought is too long. The maximum allowed length is 2,000 characters.',
        errorCode: 'CONTENT_TOO_LONG',
      });
    }

    const selectedColor = VALID_COLORS.includes(color)
      ? color
      : VALID_COLORS[Math.floor(Math.random() * VALID_COLORS.length)];

    const thought = await Thought.create({
      user: actor._id,
      userSource: req.marathonUser ? 'marathon' : 'main',
      content: trimmedContent,
      color: selectedColor,
      status: 'PENDING',
    });

    return res.status(201).json({
      success: true,
      message: 'Thank you for sharing your thoughts! Your submission is awaiting review.',
      data: {
        id: thought._id,
        status: thought.status,
        color: thought.color,
        createdAt: thought.createdAt,
      },
    });
  } catch (error) {
    console.error('[Create Thought Error]:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to submit your thought. Please try again later.',
      errorCode: 'SUBMISSION_FAILED',
    });
  }
};

export const getApprovedThoughts = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 50));
    const skip = (page - 1) * limit;

    const query = { status: 'APPROVED' };

    const total = await Thought.countDocuments(query);

    const thoughts = await Thought.find(query)
      .select('_id content color createdAt')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    return res.status(200).json({
      success: true,
      data: thoughts,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit) || 1,
      },
    });
  } catch (error) {
    console.error('[Get Approved Thoughts Error]:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve approved thoughts.',
      errorCode: 'FETCH_THOUGHTS_FAILED',
    });
  }
};

export const getApprovedThoughtById = async (req, res) => {
  try {
    const { id } = req.params;

    const thought = await Thought.findOne({ _id: id, status: 'APPROVED' })
      .select('_id content color createdAt')
      .lean();

    if (!thought) {
      return res.status(404).json({
        success: false,
        message: 'Thought not found or awaiting moderation.',
        errorCode: 'THOUGHT_NOT_FOUND',
      });
    }

    return res.status(200).json({
      success: true,
      data: thought,
    });
  } catch (error) {
    console.error('[Get Thought By ID Error]:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve thought details.',
      errorCode: 'FETCH_THOUGHT_FAILED',
    });
  }
};

export const getAdminThoughts = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 30));
    const skip = (page - 1) * limit;

    const { status, search } = req.query;
    const filter = {};

    if (status && ['PENDING', 'APPROVED'].includes(status.toUpperCase())) {
      filter.status = status.toUpperCase();
    }

    if (search && search.trim()) {
      filter.content = { $regex: escapeRegex(search.trim()), $options: 'i' };
    }

    const total = await Thought.countDocuments(filter);

    const thoughts = await Thought.find(filter)
      .populate('reviewedBy', 'fullName email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    const rawAuthorIds = thoughts
      .map((t) => (typeof t.user === 'object' && t.user?._id ? t.user._id.toString() : t.user?.toString()))
      .filter(Boolean);

    if (rawAuthorIds.length > 0) {
      const [mUsers, mainUsers, subAdminUsers] = await Promise.all([
        MarathonUser.find({ _id: { $in: rawAuthorIds } })
          .select('full_name email phone profession')
          .lean(),
        User.find({ _id: { $in: rawAuthorIds } })
          .select('fullName email phone profession role')
          .lean(),
        SubAdmin.find({ _id: { $in: rawAuthorIds } })
          .select('fullName roleName email')
          .lean(),
      ]);

      const mMap = new Map(mUsers.map((u) => [u._id.toString(), u]));
      const mainMap = new Map(mainUsers.map((u) => [u._id.toString(), u]));
      const subMap = new Map(subAdminUsers.map((u) => [u._id.toString(), u]));

      for (const t of thoughts) {
        if (!t.reviewedBy && t.reviewedByName) {
          t.reviewedBy = { fullName: t.reviewedByName };
        }
        const rawId = typeof t.user === 'object' && t.user?._id ? t.user._id.toString() : t.user?.toString();
        if (!rawId) continue;

        if (t.userSource === 'marathon' && mMap.has(rawId)) {
          t.user = formatMarathonAuthor(mMap.get(rawId));
        } else if (t.userSource === 'subadmin' && subMap.has(rawId)) {
          const sa = subMap.get(rawId);
          t.user = {
            _id: sa._id,
            fullName: t.authorName || sa.fullName || sa.roleName || sa.email,
            email: sa.email,
            role: 'subadmin',
          };
        } else if (mainMap.has(rawId)) {
          const mu = mainMap.get(rawId);
          t.user = t.authorName ? { ...mu, fullName: t.authorName } : mu;
        } else if (mMap.has(rawId)) {
          t.user = formatMarathonAuthor(mMap.get(rawId));
        } else if (subMap.has(rawId)) {
          const sa = subMap.get(rawId);
          t.user = {
            _id: sa._id,
            fullName: t.authorName || sa.fullName || sa.roleName || sa.email,
            email: sa.email,
            role: 'subadmin',
          };
        } else {
          t.user = t.authorName ? { fullName: t.authorName } : null;
        }
      }
    }

    return res.status(200).json({
      success: true,
      data: thoughts,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit) || 1,
      },
    });
  } catch (error) {
    console.error('[Admin Get Thoughts Error]:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch thought submissions for moderation.',
      errorCode: 'ADMIN_FETCH_THOUGHTS_FAILED',
    });
  }
};

export const getAdminThoughtStats = async (req, res) => {
  try {
    const [total, pending, approved] = await Promise.all([
      Thought.countDocuments(),
      Thought.countDocuments({ status: 'PENDING' }),
      Thought.countDocuments({ status: 'APPROVED' }),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        total,
        pending,
        approved,
      },
    });
  } catch (error) {
    console.error('[Admin Get Thought Stats Error]:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch thought moderation statistics.',
      errorCode: 'STATS_FETCH_FAILED',
    });
  }
};

export const approveThought = async (req, res) => {
  try {
    const { id } = req.params;

    const thought = await Thought.findById(id);

    if (!thought) {
      return res.status(404).json({
        success: false,
        message: 'Submission not found.',
        errorCode: 'THOUGHT_NOT_FOUND',
      });
    }

    thought.status = 'APPROVED';
    thought.reviewedBy = req.user._id;
    thought.reviewedByName = req.user.fullName || req.user.email || 'Admin';
    thought.reviewedAt = new Date();

    await thought.save();

    if (thought.userSource === 'marathon') {
      const mu = await MarathonUser.findById(thought.user).select('full_name email phone profession').lean();
      const plain = thought.toObject();
      if (mu) {
        plain.user = formatMarathonAuthor(mu);
      }
      return res.status(200).json({
        success: true,
        message: 'Thought approved and published successfully.',
        data: plain,
      });
    }

    await thought.populate('user', 'fullName email phone');

    return res.status(200).json({
      success: true,
      message: 'Thought approved and published successfully.',
      data: thought,
    });
  } catch (error) {
    console.error('[Approve Thought Error]:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to approve thought submission.',
      errorCode: 'APPROVE_FAILED',
    });
  }
};

export const rejectThought = async (req, res) => {
  try {
    const { id } = req.params;

    const thought = await Thought.findById(id);

    if (!thought) {
      return res.status(404).json({
        success: false,
        message: 'Submission not found.',
        errorCode: 'THOUGHT_NOT_FOUND',
      });
    }

    await Thought.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: 'Thought rejected and permanently deleted.',
      data: { id },
    });
  } catch (error) {
    console.error('[Reject Thought Error]:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete thought submission.',
      errorCode: 'REJECT_FAILED',
    });
  }
};

export const createAdminThought = async (req, res) => {
  try {
    const { content, color, status, authorName } = req.body;
    const trimmedContent = typeof content === 'string' ? content.trim() : '';
    if (trimmedContent.length < 3 || trimmedContent.length > 2000) {
      return res.status(400).json({
        success: false,
        message: 'Thought content must be between 3 and 2,000 characters.',
      });
    }

    const selectedColor = VALID_COLORS.includes(color) ? color : 'yellow';
    const nextStatus = status && ['PENDING', 'APPROVED'].includes(status.toUpperCase())
      ? status.toUpperCase()
      : 'APPROVED';
    const actorName = (authorName || '').toString().trim() || req.user.fullName || req.user.email || 'Administrator';

    const thought = await Thought.create({
      user: req.user._id,
      userSource: req.user?.role === 'subadmin' ? 'subadmin' : 'admin',
      authorName: actorName,
      content: trimmedContent,
      color: selectedColor,
      status: nextStatus,
      reviewedBy: nextStatus === 'APPROVED' ? req.user._id : null,
      reviewedByName: nextStatus === 'APPROVED' ? req.user.fullName || req.user.email || 'Admin' : '',
      reviewedAt: nextStatus === 'APPROVED' ? new Date() : null,
    });

    const plain = thought.toObject();
    plain.user = {
      _id: req.user._id,
      fullName: actorName,
      email: req.user.email,
      role: req.user.role,
    };

    return res.status(201).json({
      success: true,
      message: 'Story Board thought created successfully.',
      data: plain,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to create thought.',
    });
  }
};

export const updateAdminThought = async (req, res) => {
  try {
    const { id } = req.params;
    const { content, color, status, authorName } = req.body;

    const thought = await Thought.findById(id);
    if (!thought) {
      return res.status(404).json({
        success: false,
        message: 'Thought not found.',
      });
    }

    if (content !== undefined) {
      const trimmed = typeof content === 'string' ? content.trim() : '';
      if (trimmed.length < 3 || trimmed.length > 2000) {
        return res.status(400).json({
          success: false,
          message: 'Thought content must be between 3 and 2,000 characters.',
        });
      }
      thought.content = trimmed;
    }

    if (color !== undefined && VALID_COLORS.includes(color)) {
      thought.color = color;
    }

    if (authorName !== undefined) {
      thought.authorName = authorName.toString().trim();
    }

    if (status !== undefined && ['PENDING', 'APPROVED'].includes(status.toUpperCase())) {
      const nextStatus = status.toUpperCase();
      thought.status = nextStatus;
      if (nextStatus === 'APPROVED') {
        thought.reviewedBy = req.user._id;
        thought.reviewedByName = req.user.fullName || req.user.email || 'Admin';
        thought.reviewedAt = new Date();
      }
    }

    await thought.save();

    return res.status(200).json({
      success: true,
      message: 'Story Board thought updated successfully.',
      data: thought,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to update thought.',
    });
  }
};
