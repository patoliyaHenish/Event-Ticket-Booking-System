import {
  changeUserPassword,
  getUserProfile
} from '../services/profile.service.js';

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

export const changePassword = async (req, res, next) => {
  try {
    const result = await changeUserPassword(
      req.user.id,
      req.body.currentPassword,
      req.body.newPassword
    );

    return res.status(200).json(result);
  } catch (error) {
    if (error.code === 'USER_NOT_FOUND') {
      return res.status(404).json({ message: error.message });
    }

    if (error.code === 'INVALID_CURRENT_PASSWORD') {
      return res.status(400).json({ message: error.message });
    }

    return next(error);
  }
};

export default getProfile;
