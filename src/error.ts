export class ValidationError extends Error {
  constructor(message = "validation error") {
    super(message);
    this.name = "ValidationError";
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class NotFoundError extends Error {
  constructor(message = "not found") {
    super(message);
    this.name = "NotFoundError";
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class NetworkError extends Error {
  constructor(message = "network error") {
    super(message);
    this.name = "NetworkError";
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class UnknownError extends Error {
  constructor(message = "unknown error") {
    super(message);
    this.name = "UnknownError";
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class SystemError extends Error {
  constructor(message = "system error") {
    super(message);
    this.name = "SystemError";
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class UserError extends Error {
  constructor(message = "user error") {
    super(message);
    this.name = "UserError";
    Object.setPrototypeOf(this, new.target.prototype);
  }
}
