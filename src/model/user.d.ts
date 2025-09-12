/**
 * 用户类型
 */
export type UserType = {
    id: number; // 主键，自增，一般是可选的
    username: string; // 用户昵称
    userAccount: string; // 账号
    avatarUrl?: string; // 用户头像，可为空
    gender: number; // 性别（0：女，1：男等）
    email: string; // 邮箱
    userStatus: number; // 状态，0-正常
    phone: string; // 电话
    createTime: Date; // 创建时间，Date 通常以字符串形式从后端传递
    userRole: number; // 用户类型，0-普通用户，1-管理员
    profile?: string;
    tags: string[];
};

export type LoginUserType = {
    userAccount: string;
    userPassword: string;
}