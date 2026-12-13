import userRepository from '../repositories/user.repository.js';

export const getAllUsers = async (filters = {}) =>
  userRepository.findAllUsers(filters);

export default { getAllUsers };
