import EventConfig from '../models/EventConfig.js';

export const getEventConfig = async (req, res) => {
  try {
    let config = await EventConfig.findOne();
    if (!config) {
      config = await EventConfig.create({
        programName: 'ANTI-DRUG MOVEMENT MINI-MARATHON RUN 2027',
        slogan: 'WE RISE. WE RUN. WE RESIST.',
        subSlogan: 'Anti Drug Mini-Marathon',
        location: 'Adoni, Andhra Pradesh, India',
        venue: 'Chinmaya Mission, Adoni',
        eventDate: new Date('2027-01-31T06:00:00.000+05:30'),
        eventTime: '6:00 AM onwards',
        organizers: ['Chinmaya Mission, Adoni', 'Chinmaya Yuva Kendra, Adoni'],
        registrationOpen: true,
        registrationEndDate: new Date('2027-01-30T23:59:59.000+05:30'),
      });
    } else {
      let needsSave = false;
      const parsedEvent = new Date(config.eventDate);
      const isOldEventDate =
        Number.isNaN(parsedEvent.getTime()) ||
        parsedEvent.getTime() === new Date('2026-12-20T06:00:00.000+05:30').getTime() ||
        parsedEvent.getTime() === new Date('2027-01-24T06:00:00.000+05:30').getTime() ||
        parsedEvent.getUTCFullYear() === 2026 ||
        (parsedEvent.getUTCFullYear() === 2027 && parsedEvent.getUTCMonth() === 0 && parsedEvent.getUTCDate() === 24);
      if (isOldEventDate) {
        config.eventDate = new Date('2027-01-31T06:00:00.000+05:30');
        needsSave = true;
      }

      const parsedEnd = config.registrationEndDate ? new Date(config.registrationEndDate) : null;
      if (!parsedEnd || Number.isNaN(parsedEnd.getTime()) || parsedEnd.getUTCFullYear() <= 2026) {
        config.registrationEndDate = new Date('2027-01-30T23:59:59.000+05:30');
        needsSave = true;
      }

      if (
        config.programName === 'ANTI-DRUG MOVEMENT MARATHON RUN 2026' ||
        config.programName === 'ANTI-DRUG MOVEMENT MINI-MARATHON RUN 2026'
      ) {
        config.programName = 'ANTI-DRUG MOVEMENT MINI-MARATHON RUN 2027';
        needsSave = true;
      }
      if (config.slogan === 'YOUR LIFE. YOUR CHOICE.' || !config.slogan || config.subSlogan === 'RUN FOR LIFE. STAND AGAINST DRUGS') {
        config.slogan = 'WE RISE. WE RUN. WE RESIST.';
        config.subSlogan = 'Anti Drug Mini-Marathon';
        needsSave = true;
      }
      if (needsSave) {
        await config.save();
      }
    }
    res.json({ success: true, data: config });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const normalizeIstDateInput = (value) => {
  if (typeof value !== 'string') return value;
  const trimmed = value.trim();
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(trimmed)) {
    return trimmed.length === 16 ? `${trimmed}:00+05:30` : `${trimmed}+05:30`;
  }
  return value;
};

export const updateEventConfig = async (req, res) => {
  try {
    const payload = { ...req.body };
    if (payload.eventDate) payload.eventDate = normalizeIstDateInput(payload.eventDate);
    if (payload.registrationStartDate) payload.registrationStartDate = normalizeIstDateInput(payload.registrationStartDate);
    if (payload.registrationEndDate) payload.registrationEndDate = normalizeIstDateInput(payload.registrationEndDate);

    let config = await EventConfig.findOne();
    if (!config) {
      config = new EventConfig(payload);
    } else {
      Object.assign(config, payload);
    }
    await config.save();
    res.json({
      success: true,
      message: 'Event configuration updated successfully',
      data: config,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
