import { getUserProfile } from '../services/profile.service.js';

export const getProfile = async (req, res, next) => {
  try {
    const profile = await getUserProfile(req.user.id);

    return res.status(200).json({
      message: 'Profile retrieved successfully.',
      profile
    });
  } catch (error) {
    if (error.code === 'USER_NOT_FOUND') {
      return res.status(404).json({ message: error.message });
    }

    return next(error);
  }
};

export default getProfile;
