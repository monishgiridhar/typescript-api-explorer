/**
 * Domain models representing resources returned by the JSONPlaceholder REST API.
 * https://jsonplaceholder.typicode.com/
 */

export type UserId = number;
export type PostId = number;
export type CommentId = number;

export interface GeoCoordinates {
  readonly lat: string;
  readonly lng: string;
}

export interface UserAddress {
  readonly street: string;
  readonly suite: string;
  readonly city: string;
  readonly zipcode: string;
  readonly geo: GeoCoordinates;
}

export interface UserCompany {
  readonly name: string;
  readonly catchPhrase: string;
  readonly bs: string;
}

export interface User {
  readonly id: UserId;
  readonly name: string;
  readonly username: string;
  readonly email: string;
  readonly address: UserAddress;
  readonly phone?: string;
  readonly website?: string;
  readonly company?: UserCompany;
}

export interface Post {
  readonly id: PostId;
  readonly userId: UserId;
  readonly title: string;
  readonly body: string;
}

export interface Comment {
  readonly id: CommentId;
  readonly postId: PostId;
  readonly name: string;
  readonly email: string;
  readonly body: string;
}

/**
 * Lightweight projection derived from User using TypeScript's Pick utility type.
 */
export type UserSummary = Pick<User, "id" | "name" | "username" | "email"> & {
  readonly companyName?: string;
};
