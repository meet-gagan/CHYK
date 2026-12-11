import ContactMessage from '../models/ContactMessage.js';

export const submitContactMessage = async (req, res) => {
  try {
    const actor = req.marathonUser || req.user || null;
    const { fullName, name, email, phone, category, message, question, doubt } = req.body || {};
    const finalName = (fullName || name || '').trim();
    const finalMessage = (message || question || doubt || '').trim();

    if (!finalName || !finalMessage) {
      return res.status(400).json({
        success: false,
        message: 'Both your Name and your Doubt/Question are required.',
      });
    }

    const finalEmail = (email || '').trim() || (actor ? actor.email : '') || 'faq@chinmayamissionadoni.org';
    const finalPhone = (phone || '').trim() || (actor ? actor.phone : '') || 'Not Provided';
    const finalCategory = (category || 'Marathon FAQ Question').trim();

    const contact = new ContactMessage({
      userId: actor ? actor._id : null,
      fullName: finalName,
      email: finalEmail,
      phone: finalPhone,
      category: finalCategory,
      message: finalMessage,
      status: 'NEW',
    });
    await contact.save();

    res.status(201).json({
      success: true,
      message: 'Your doubt/question has been submitted to the admin panel successfully!',
      data: contact,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getContactMessagesAdmin = async (req, res) => {
  try {
    const messages = await ContactMessage.find().sort({ createdAt: -1 });
    res.json({ success: true, data: messages });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getUserContactMessages = async (req, res) => {
  try {
    const actor = req.marathonUser || req.user;
    if (!actor) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }
    const orFilters = [{ userId: actor._id }];
    if (actor.phone) orFilters.push({ phone: actor.phone });
    if (actor.email) orFilters.push({ email: actor.email });

    const messages = await ContactMessage.find({
      $or: orFilters,
    }).sort({ createdAt: -1 });
    res.json({ success: true, data: messages });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const updateContactStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body || {};

    if (!['NEW', 'READ', 'RESPONDED'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    const updated = await ContactMessage.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Message not found' });
    }

    res.json({ success: true, message: 'Status updated', data: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const deleteContactMessage = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await ContactMessage.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Message not found' });
    }

    res.json({ success: true, message: 'Message deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

