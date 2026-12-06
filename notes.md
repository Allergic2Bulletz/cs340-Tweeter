## Structure
Feed: Shows all the statuses of user A's following (latest status first)
Story: Shows all of user A's statuses
Following: Shows all of user A's following
Followers: Shows all users that follow user A

Posts have mentions + URLs (clickable), mention users by alias (handle)
Clicking the alias of a user makes them "User A" (including Feed)



## TODO
Following a user seems to increase users by the current user count instead of +1

Presumably we will need to make sure we cannot post as another user. Also, we may need to guard against following/unfollowing as another user.

Merge Folowees/FollowersScroller into UserScroller

navigateToUser & extractAlias functions should be extracted to a helper file or smth because both scrollers & UserItem/StatusItem use them