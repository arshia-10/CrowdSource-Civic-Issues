import mongoose from 'mongoose';

const complaintSchema = new mongoose.Schema(
  {
    // Complaint Identification
    complaintId: {
      type: String,
      unique: true,
      index: true,
    },

    // Complaint Details
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [5, 'Title must be at least 5 characters'],
      maxlength: [200, 'Title must not exceed 200 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      minlength: [20, 'Description must be at least 20 characters'],
      maxlength: [5000, 'Description must not exceed 5000 characters'],
    },
    category: {
      type: String,
      required: true,
      enum: [
        'Water & Sewerage',
        'Electricity',
        'Transportation',
        'Social Welfare',
        'Garbage Collection',
        'Fire Services',
        'Street Light Repair',
        'Road Maintenance',
        'Environment Sustainability',
      ],
      index: true,
    },

    // Location
    location: {
      address: {
        type: String,
        required: true,
      },
      sector: String,
      latitude: {
        type: Number,
        required: false,
      },
      longitude: {
        type: Number,
        required: false,
      },
      city: String,
    },

    // Media
    images: [
      {
        type: String, // URL of uploaded image
      },
    ],

    // Status & Priority
    status: {
      type: String,
      enum: ['Open', 'In Progress', 'Pending', 'Resolved'],
      default: 'Open',
      index: true,
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium',
    },

    // Relationships
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      sparse: true,
    },

    // Engagement
    votes: {
      type: Number,
      default: 0,
    },
    voterIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    comments: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Comment',
      },
    ],

    // Official Response
    response: String,
    respondedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    respondedAt: Date,

    // Tracking
    shareUrl: String,
    resolvedAt: Date,
  },
  {
    timestamps: true,
  }
);

// Indexes
complaintSchema.index({ createdBy: 1, createdAt: -1 });
complaintSchema.index({ status: 1, priority: -1 });
complaintSchema.index({ category: 1, status: 1 });
complaintSchema.index({ votes: -1 }); // For trending complaints

// Auto-generate complaintId
complaintSchema.pre('save', async function (next) {
  if (!this.complaintId) {
    const count = await mongoose.model('Complaint').countDocuments();
    this.complaintId = `CMP${String(count + 1).padStart(5, '0')}`;
  }
  next();
});

const Complaint = mongoose.model('Complaint', complaintSchema);

export default Complaint;
