import CommunityGroup from '../models/CommunityGroup.js';
import CommunityPost from '../models/CommunityPost.js';
import PostComment from '../models/PostComment.js';
import User from '../models/User.js';
import ActivityLog from '../models/ActivityLog.js';
import logger from '../utils/logger.js';

// Create Community Group
export const createCommunityGroup = async (req, res, next) => {
  try {
    const { name, description, category, groupImage } = req.body;

    // Check if group name already exists
    const existingGroup = await CommunityGroup.findOne({ name });
    if (existingGroup) {
      return res.status(400).json({
        success: false,
        message: 'Group name already exists',
      });
    }

    const newGroup = new CommunityGroup({
      name,
      description,
      category,
      groupImage,
      founders: [req.userId],
      members: [req.userId],
      memberCount: 1,
    });

    await newGroup.save();

    logger.info(`✅ Community group created: ${name}`);

    return res.status(201).json({
      success: true,
      message: 'Community group created successfully',
      group: newGroup,
    });
  } catch (error) {
    next(error);
  }
};

// Get All Community Groups
export const getAllCommunityGroups = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, category, search } = req.query;

    let query = { isActive: true };

    if (category) {
      query.category = category;
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (page - 1) * limit;

    let groups = await CommunityGroup.find(query)
      .sort({ lastActivity: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate('founders', 'fullName profileImage')
      .populate('members', 'fullName profileImage');

    let total = await CommunityGroup.countDocuments(query);

    // If no groups exist yet, seed default groups once
    if (total === 0) {
      const seedGroups = [
        {
          name: 'Water Conservation Group',
          description: 'Community group focused on water conservation and management initiatives.',
          category: 'Environment',
          groupImage: null,
          members: [],
          memberCount: 0,
          whatsappLink: 'https://chat.whatsapp.com/ETKtWWheRCp6uTPntUedU9?mode=gi_t',
        },
        {
          name: 'Local Safety Watch',
          description: 'Neighborhood watch group ensuring safety and security in our community.',
          category: 'Safety',
          groupImage: null,
          members: [],
          memberCount: 0,
          whatsappLink: 'https://chat.whatsapp.com/KZ4X2lpYSaXFeeDxiJWZLN?mode=gi_t',
        },
        {
          name: 'Clean Streets Initiative',
          description: 'Citizens working together to keep our streets and public spaces clean.',
          category: 'Cleanliness',
          groupImage: null,
          members: [],
          memberCount: 0,
          whatsappLink: 'https://chat.whatsapp.com/CphB1Ho9vJHAfPLSWGVzZI?mode=gi_t',
        },
        {
          name: 'Public Transport Improvement',
          description: 'Advocating for better public transportation services and infrastructure.',
          category: 'Transportation',
          groupImage: null,
          members: [],
          memberCount: 0,
          whatsappLink: 'https://chat.whatsapp.com/BTnyvhxIj2R1caGG2oRU9N?mode=gi_t',
        },
      ];

      await CommunityGroup.insertMany(seedGroups);

      // Re-run query after seeding
      groups = await CommunityGroup.find(query)
        .sort({ lastActivity: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .populate('founders', 'fullName profileImage')
        .populate('members', 'fullName profileImage');

      total = await CommunityGroup.countDocuments(query);
    }

    return res.status(200).json({
      success: true,
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      groups,
    });
  } catch (error) {
    next(error);
  }
};

// Get Single Group
export const getCommunityGroupById = async (req, res, next) => {
  try {
    const group = await CommunityGroup.findById(req.params.id)
      .populate('founders', 'fullName profileImage')
      .populate('members', 'fullName profileImage');

    if (!group) {
      return res.status(404).json({
        success: false,
        message: 'Group not found',
      });
    }

    return res.status(200).json({
      success: true,
      group,
    });
  } catch (error) {
    next(error);
  }
};

// Join Community Group
export const joinCommunityGroup = async (req, res, next) => {
  try {
    const group = await CommunityGroup.findById(req.params.id);

    if (!group) {
      return res.status(404).json({
        success: false,
        message: 'Group not found',
      });
    }

    // Check if user already member
    if (group.members.includes(req.userId)) {
      return res.status(400).json({
        success: false,
        message: 'You are already a member of this group',
      });
    }

    group.members.push(req.userId);
    group.memberCount += 1;
    await group.save();

    logger.info(`✅ User joined group: ${group.name}`);

    return res.status(200).json({
      success: true,
      message: 'Joined group successfully',
      group,
    });
  } catch (error) {
    next(error);
  }
};

// Leave Community Group
export const leaveCommunityGroup = async (req, res, next) => {
  try {
    const group = await CommunityGroup.findById(req.params.id);

    if (!group) {
      return res.status(404).json({
        success: false,
        message: 'Group not found',
      });
    }

    if (!group.members.includes(req.userId)) {
      return res.status(400).json({
        success: false,
        message: 'You are not a member of this group',
      });
    }

    group.members = group.members.filter((id) => id.toString() !== req.userId);
    group.memberCount -= 1;
    await group.save();

    logger.info(`✅ User left group: ${group.name}`);

    return res.status(200).json({
      success: true,
      message: 'Left group successfully',
      group,
    });
  } catch (error) {
    next(error);
  }
};

// Create Post in Group
export const createCommunityPost = async (req, res, next) => {
  try {
    const { groupId } = req.params;
    const { title, content, images } = req.body;

    const group = await CommunityGroup.findById(groupId);

    if (!group) {
      return res.status(404).json({
        success: false,
        message: 'Group not found',
      });
    }

    const newPost = new CommunityPost({
      groupId,
      authorId: req.userId,
      title,
      content,
      images: images || [],
    });

    await newPost.save();

    // Update group post count and last activity
    group.totalPosts += 1;
    group.lastActivity = new Date();
    await group.save();

    logger.info(`✅ Post created in group: ${groupId}`);

    return res.status(201).json({
      success: true,
      message: 'Post created successfully',
      post: newPost,
    });
  } catch (error) {
    next(error);
  }
};

// Get Group Posts
export const getCommunityGroupPosts = async (req, res, next) => {
  try {
    const { groupId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    const skip = (page - 1) * limit;

    const posts = await CommunityPost.find({
      groupId,
      isDeleted: false,
    })
      .sort({ isPinned: -1, createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate('authorId', 'fullName profileImage reputation');

    const total = await CommunityPost.countDocuments({
      groupId,
      isDeleted: false,
    });

    return res.status(200).json({
      success: true,
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      posts,
    });
  } catch (error) {
    next(error);
  }
};

// Like Post
export const likeCommunityPost = async (req, res, next) => {
  try {
    const post = await CommunityPost.findById(req.params.postId);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found',
      });
    }

    const hasLiked = post.likedBy.includes(req.userId);

    if (hasLiked) {
      post.likedBy = post.likedBy.filter((id) => id.toString() !== req.userId);
      post.likes -= 1;
    } else {
      post.likedBy.push(req.userId);
      post.likes += 1;
    }

    await post.save();

    return res.status(200).json({
      success: true,
      message: hasLiked ? 'Like removed' : 'Like added',
      likes: post.likes,
      hasLiked: !hasLiked,
    });
  } catch (error) {
    next(error);
  }
};
