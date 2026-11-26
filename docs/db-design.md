# DB Design

## User

- id
- userName
- email
- password
- gender
- provider

## Post

- id
- content
- userId
- createdAt
- updatedAt
- isDeleted
- reactionCounts
- commentsCounts
- allowComments [Boolean]

## Comment

- id
- content
- userId
- postId
- parentId
- reactionCounts
- createdAt
- updatedAt

## Reaction

- id
- userId
- refId [ postId , commentId ]
- onModel [ 'Post','Comment' ]
- type ENUM('like','love','care','angry')
- createdAt
- updatedAt
