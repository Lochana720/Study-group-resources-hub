import Resource from '../models/Resource.js';
import Group from '../models/Group.js';
import Contribution from '../models/Contribution.js';
import fs from 'fs';
import path from 'path';

// @desc    Upload a file or add a link
// @route   POST /api/groups/:id/resources
// @access  Private
export const uploadResource = async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) {
        return res.status(404).json({ success: false, message: 'Group not found' });
    }

    const { type, title, description, tags, url } = req.body;
    
    // Check if user is a member of the group
    const isMember = group.members.some(m => m.user.toString() === req.user._id.toString());
    if (!isMember) {
        return res.status(403).json({ success: false, message: 'Only group members can add resources' });
    }

    let resourceUrl = url;
    let fileName = '';

    if (type === 'file') {
        if (!req.file) {
            return res.status(400).json({ success: false, message: 'No file uploaded' });
        }
        resourceUrl = `uploads/${req.file.filename}`;
        fileName = req.file.originalname;
    }

    const resource = await Resource.create({
      group: group._id,
      title,
      type,
      url: resourceUrl,
      fileOriginalName: fileName,
      tags: tags ? tags.split(',').map(tag => tag.trim()) : [],
      description,
      uploadedBy: req.user._id
    });

    // Update contribution points
    const points = type === 'file' ? 5 : 3;
    await Contribution.findOneAndUpdate(
        { group: group._id, user: req.user._id },
        { 
            $inc: { score: points },
            $push: { activities: { action: `Uploaded ${type}: ${title}`, points, createdAt: new Date() }}
        }
    );

    res.status(201).json({ success: true, data: resource });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get resources for a group
// @route   GET /api/groups/:id/resources
// @access  Private
export const getResources = async (req, res) => {
  try {
    const { search } = req.query;
    let query = { group: req.params.id };

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    const resources = await Resource.find(query)
      .populate('uploadedBy', 'name')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, data: resources });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete a resource
// @route   DELETE /api/groups/:id/resources/:resourceId
// @access  Private
export const deleteResource = async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.resourceId);
    if (!resource) {
      return res.status(404).json({ success: false, message: 'Resource not found' });
    }

    const group = await Group.findById(resource.group);
    
    // Check if user is uploader or admin
    const isAdmin = group.members.some(m => m.user.toString() === req.user._id.toString() && m.role === 'admin');
    const isUploader = resource.uploadedBy.toString() === req.user._id.toString();

    if (!isAdmin && !isUploader) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this resource' });
    }

    // If file, delete from storage
    if (resource.type === 'file') {
      const filePath = path.join(process.cwd(), resource.url);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    await Resource.findByIdAndDelete(req.params.resourceId);

    res.status(200).json({ success: true, message: 'Resource deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
