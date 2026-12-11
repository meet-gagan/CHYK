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
        registrationEndDate: new Date('2026-11-30T23:59:59.000+05:30'),
      });
    } else {
      let needsSave = false;
      if (
        new Date(config.eventDate).getTime() === new Date('2026-12-20T06:00:00.000+05:30').getTime() ||
        new Date(config.eventDate).getTime() === new Date('2027-01-24T06:00:00.000+05:30').getTime() ||
        new Date(config.eventDate).getFullYear() === 2026
      ) {
        config.eventDate = new Date('2027-01-31T06:00:00.000+05:30');
        needsSave = true;
      }
      if (!config.registrationEndDate || new Date(config.registrationEndDate).getMonth() === 11) {
        config.registrationEndDate = new Date('2026-11-30T23:59:59.000+05:30');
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

export const updateEventConfig = async (req, res) => {
  try {
    let config = await EventConfig.findOne();
    if (!config) {
      config = new EventConfig(req.body);
    } else {
      Object.assign(config, req.body);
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
