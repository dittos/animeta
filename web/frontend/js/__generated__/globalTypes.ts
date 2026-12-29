export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string; }
  String: { input: string; output: string; }
  Boolean: { input: boolean; output: boolean; }
  Int: { input: number; output: number; }
  Float: { input: number; output: number; }
  GraphQLTimestamp: { input: any; output: any; }
};

export type Category = Node & {
  __typename?: 'Category';
  databaseId: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  name: Scalars['String']['output'];
  user: Maybe<User>;
};

export type CreateCategoryInput = {
  name: Scalars['String']['input'];
};

export type CreateCategoryResult = {
  __typename?: 'CreateCategoryResult';
  category: Category;
};

export type CreatePostInput = {
  comment: Scalars['String']['input'];
  containsSpoiler: InputMaybe<Scalars['Boolean']['input']>;
  publishTwitter: InputMaybe<Scalars['Boolean']['input']>;
  rating: InputMaybe<Scalars['Float']['input']>;
  recordId: Scalars['ID']['input'];
  status: Scalars['String']['input'];
  statusType: StatusType;
};

export type CreatePostResult = {
  __typename?: 'CreatePostResult';
  post: Post;
};

export type CreateRecordInput = {
  categoryId: InputMaybe<Scalars['ID']['input']>;
  comment: Scalars['String']['input'];
  publishTwitter: InputMaybe<Scalars['Boolean']['input']>;
  rating: InputMaybe<Scalars['Float']['input']>;
  status: Scalars['String']['input'];
  statusType: StatusType;
  title: Scalars['String']['input'];
};

export type CreateRecordResult = {
  __typename?: 'CreateRecordResult';
  post: Maybe<Post>;
  record: Record;
};

export type Credit = {
  __typename?: 'Credit';
  name: Maybe<Scalars['String']['output']>;
  personId: Scalars['ID']['output'];
  type: Maybe<CreditType>;
};

export const enum CreditType {
  CharacterDesign = 'CHARACTER_DESIGN',
  ChiefDirector = 'CHIEF_DIRECTOR',
  Director = 'DIRECTOR',
  Music = 'MUSIC',
  OriginalWork = 'ORIGINAL_WORK',
  SeriesComposition = 'SERIES_COMPOSITION',
  SeriesDirector = 'SERIES_DIRECTOR'
};

export type CuratedList = {
  __typename?: 'CuratedList';
  id: Scalars['ID']['output'];
  name: Maybe<Scalars['String']['output']>;
  works: Maybe<CuratedListWorkConnection>;
};

export type CuratedListWorkConnection = {
  __typename?: 'CuratedListWorkConnection';
  edges: Maybe<Array<Maybe<CuratedListWorkEdge>>>;
  totalCount: Maybe<Scalars['Int']['output']>;
};

export type CuratedListWorkEdge = {
  __typename?: 'CuratedListWorkEdge';
  node: Maybe<Work>;
};

export const enum DatePrecision {
  Date = 'DATE',
  DateTime = 'DATE_TIME',
  YearMonth = 'YEAR_MONTH'
};

export type DeleteCategoryInput = {
  categoryId: Scalars['ID']['input'];
};

export type DeleteCategoryResult = {
  __typename?: 'DeleteCategoryResult';
  deleted: Scalars['Boolean']['output'];
  user: Maybe<User>;
};

export type DeletePostInput = {
  postId: Scalars['ID']['input'];
};

export type DeletePostResult = {
  __typename?: 'DeletePostResult';
  deleted: Scalars['Boolean']['output'];
  record: Maybe<Record>;
};

export type DeleteRecordInput = {
  recordId: Scalars['ID']['input'];
};

export type DeleteRecordResult = {
  __typename?: 'DeleteRecordResult';
  deleted: Scalars['Boolean']['output'];
  user: Maybe<User>;
};

export type Episode = {
  __typename?: 'Episode';
  number: Scalars['Int']['output'];
  postCount: Maybe<Scalars['Int']['output']>;
  suspendedUserCount: Maybe<Scalars['Int']['output']>;
  userCount: Maybe<Scalars['Int']['output']>;
};

export type Mutation = {
  __typename?: 'Mutation';
  _empty: Maybe<Scalars['Boolean']['output']>;
  createCategory: CreateCategoryResult;
  createPost: CreatePostResult;
  createRecord: CreateRecordResult;
  deleteCategory: DeleteCategoryResult;
  deletePost: DeletePostResult;
  deleteRecord: DeleteRecordResult;
  renameCategory: RenameCategoryResult;
  updateCategoryOrder: UpdateCategoryOrderResult;
  updateRecordCategoryId: UpdateRecordCategoryIdResult;
  updateRecordRating: UpdateRecordRatingResult;
  updateRecordTitle: UpdateRecordTitleResult;
};


export type MutationCreateCategoryArgs = {
  input: CreateCategoryInput;
};


export type MutationCreatePostArgs = {
  input: CreatePostInput;
};


export type MutationCreateRecordArgs = {
  input: CreateRecordInput;
};


export type MutationDeleteCategoryArgs = {
  input: DeleteCategoryInput;
};


export type MutationDeletePostArgs = {
  input: DeletePostInput;
};


export type MutationDeleteRecordArgs = {
  input: DeleteRecordInput;
};


export type MutationRenameCategoryArgs = {
  input: RenameCategoryInput;
};


export type MutationUpdateCategoryOrderArgs = {
  input: UpdateCategoryOrderInput;
};


export type MutationUpdateRecordCategoryIdArgs = {
  input: UpdateRecordCategoryIdInput;
};


export type MutationUpdateRecordRatingArgs = {
  input: UpdateRecordRatingInput;
};


export type MutationUpdateRecordTitleArgs = {
  input: UpdateRecordTitleInput;
};

export type Node = {
  id: Scalars['ID']['output'];
};

export type Post = Node & {
  __typename?: 'Post';
  comment: Maybe<Scalars['String']['output']>;
  containsSpoiler: Maybe<Scalars['Boolean']['output']>;
  databaseId: Scalars['String']['output'];
  episode: Maybe<Episode>;
  id: Scalars['ID']['output'];
  rating: Maybe<Scalars['Float']['output']>;
  record: Maybe<Record>;
  status: Maybe<Scalars['String']['output']>;
  statusType: Maybe<StatusType>;
  updatedAt: Maybe<Scalars['GraphQLTimestamp']['output']>;
  user: Maybe<User>;
  work: Maybe<Work>;
};

export type PostConnection = {
  __typename?: 'PostConnection';
  hasMore: Scalars['Boolean']['output'];
  nodes: Array<Post>;
};

export type Query = {
  __typename?: 'Query';
  curatedList: Maybe<CuratedList>;
  curatedLists: Array<CuratedList>;
  currentTablePeriod: TablePeriod;
  currentUser: Maybe<User>;
  post: Maybe<Post>;
  record: Maybe<Record>;
  searchWorks: Maybe<SearchWorksResult>;
  tablePeriod: Maybe<TablePeriod>;
  tablePeriodNotice: Maybe<TablePeriodNotice>;
  tablePeriods: Array<TablePeriod>;
  timeline: Maybe<Array<Maybe<Post>>>;
  user: Maybe<User>;
  userByName: Maybe<User>;
  weeklyWorksChart: Array<WorksChartItem>;
  work: Maybe<Work>;
  workByTitle: Maybe<Work>;
};


export type QueryCuratedListArgs = {
  id: Scalars['ID']['input'];
};


export type QueryPostArgs = {
  id: Scalars['ID']['input'];
};


export type QueryRecordArgs = {
  id: Scalars['ID']['input'];
};


export type QuerySearchWorksArgs = {
  query: Scalars['String']['input'];
};


export type QueryTablePeriodArgs = {
  period: Scalars['String']['input'];
};


export type QueryTimelineArgs = {
  beforeId: InputMaybe<Scalars['ID']['input']>;
  count: InputMaybe<Scalars['Int']['input']>;
};


export type QueryUserArgs = {
  id: Scalars['ID']['input'];
};


export type QueryUserByNameArgs = {
  name: Scalars['String']['input'];
};


export type QueryWeeklyWorksChartArgs = {
  limit: Scalars['Int']['input'];
};


export type QueryWorkArgs = {
  id: Scalars['ID']['input'];
};


export type QueryWorkByTitleArgs = {
  title: Scalars['String']['input'];
};

export type Recommendation = RecommendationByCredit;

export type RecommendationByCredit = {
  __typename?: 'RecommendationByCredit';
  credit: Maybe<Credit>;
  related: Maybe<Array<WorkCredit>>;
  score: Maybe<Scalars['Int']['output']>;
};

export type Record = Node & {
  __typename?: 'Record';
  category: Maybe<Category>;
  databaseId: Scalars['String']['output'];
  hasNewerEpisode: Maybe<Scalars['Boolean']['output']>;
  id: Scalars['ID']['output'];
  posts: PostConnection;
  rating: Maybe<Scalars['Float']['output']>;
  status: Maybe<Scalars['String']['output']>;
  statusType: Maybe<StatusType>;
  title: Maybe<Scalars['String']['output']>;
  updatedAt: Maybe<Scalars['GraphQLTimestamp']['output']>;
  user: Maybe<User>;
  work: Maybe<Work>;
};


export type RecordPostsArgs = {
  beforeId: InputMaybe<Scalars['ID']['input']>;
  count: InputMaybe<Scalars['Int']['input']>;
};

export type RecordConnection = {
  __typename?: 'RecordConnection';
  nodes: Array<Record>;
};

export type RecordFilter = {
  __typename?: 'RecordFilter';
  allCount: Scalars['Int']['output'];
  items: Array<RecordFilterItem>;
};

export type RecordFilterItem = {
  __typename?: 'RecordFilterItem';
  count: Scalars['Int']['output'];
  key: Scalars['String']['output'];
};

export type RecordFilters = {
  __typename?: 'RecordFilters';
  categoryId: RecordFilter;
  filteredCount: Scalars['Int']['output'];
  statusType: RecordFilter;
  totalCount: Scalars['Int']['output'];
};

export const enum RecordOrder {
  Date = 'DATE',
  Rating = 'RATING',
  Title = 'TITLE'
};

export type RenameCategoryInput = {
  categoryId: Scalars['ID']['input'];
  name: Scalars['String']['input'];
};

export type RenameCategoryResult = {
  __typename?: 'RenameCategoryResult';
  category: Category;
};

export type SearchWorksResult = {
  __typename?: 'SearchWorksResult';
  edges: Array<SearchWorksResultEdge>;
};

export type SearchWorksResultEdge = {
  __typename?: 'SearchWorksResultEdge';
  node: Work;
  recordCount: Maybe<Scalars['Int']['output']>;
};

export const enum SourceType {
  FourKoma = 'FOUR_KOMA',
  Game = 'GAME',
  LightNovel = 'LIGHT_NOVEL',
  Manga = 'MANGA',
  Novel = 'NOVEL',
  Original = 'ORIGINAL',
  VisualNovel = 'VISUAL_NOVEL'
};

export const enum StatusType {
  Finished = 'FINISHED',
  Interested = 'INTERESTED',
  Suspended = 'SUSPENDED',
  Watching = 'WATCHING'
};

export type TablePeriod = {
  __typename?: 'TablePeriod';
  isCurrent: Scalars['Boolean']['output'];
  isRecommendationEnabled: Scalars['Boolean']['output'];
  items: Array<TablePeriodItem>;
  month: Scalars['Int']['output'];
  period: Scalars['String']['output'];
  year: Scalars['Int']['output'];
};


export type TablePeriodItemsArgs = {
  onlyAdded?: InputMaybe<Scalars['Boolean']['input']>;
  username: InputMaybe<Scalars['String']['input']>;
  withRecommendations?: InputMaybe<Scalars['Boolean']['input']>;
};

export type TablePeriodItem = {
  __typename?: 'TablePeriodItem';
  recommendationScore: Maybe<Scalars['Int']['output']>;
  recommendations: Maybe<Array<Recommendation>>;
  record: Maybe<Record>;
  title: Scalars['String']['output'];
  work: Work;
};

export type TablePeriodNotice = {
  __typename?: 'TablePeriodNotice';
  content: Scalars['String']['output'];
  id: Scalars['String']['output'];
  showUntil: Maybe<Scalars['GraphQLTimestamp']['output']>;
};

export type UpdateCategoryOrderInput = {
  categoryIds: Array<Scalars['ID']['input']>;
};

export type UpdateCategoryOrderResult = {
  __typename?: 'UpdateCategoryOrderResult';
  categories: Array<Category>;
};

export type UpdateRecordCategoryIdInput = {
  categoryId: InputMaybe<Scalars['ID']['input']>;
  recordId: Scalars['ID']['input'];
};

export type UpdateRecordCategoryIdResult = {
  __typename?: 'UpdateRecordCategoryIdResult';
  record: Record;
};

export type UpdateRecordRatingInput = {
  rating: InputMaybe<Scalars['Float']['input']>;
  recordId: Scalars['ID']['input'];
};

export type UpdateRecordRatingResult = {
  __typename?: 'UpdateRecordRatingResult';
  record: Record;
};

export type UpdateRecordTitleInput = {
  recordId: Scalars['ID']['input'];
  title: Scalars['String']['input'];
};

export type UpdateRecordTitleResult = {
  __typename?: 'UpdateRecordTitleResult';
  record: Record;
};

export type User = Node & {
  __typename?: 'User';
  categories: Array<Category>;
  databaseId: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  isCurrentUser: Scalars['Boolean']['output'];
  isTwitterConnected: Maybe<Scalars['Boolean']['output']>;
  joinedAt: Maybe<Scalars['GraphQLTimestamp']['output']>;
  name: Maybe<Scalars['String']['output']>;
  postCount: Maybe<Scalars['Int']['output']>;
  posts: PostConnection;
  recordCount: Maybe<Scalars['Int']['output']>;
  recordFilters: RecordFilters;
  records: RecordConnection;
};


export type UserPostsArgs = {
  beforeId: InputMaybe<Scalars['ID']['input']>;
  count: InputMaybe<Scalars['Int']['input']>;
};


export type UserRecordFiltersArgs = {
  categoryId: InputMaybe<Scalars['ID']['input']>;
  statusType: InputMaybe<StatusType>;
};


export type UserRecordsArgs = {
  categoryId: InputMaybe<Scalars['ID']['input']>;
  first: InputMaybe<Scalars['Int']['input']>;
  orderBy: InputMaybe<RecordOrder>;
  statusType: InputMaybe<StatusType>;
};

export type Work = Node & {
  __typename?: 'Work';
  databaseId: Scalars['String']['output'];
  episode: Maybe<Episode>;
  episodes: Maybe<Array<Episode>>;
  id: Scalars['ID']['output'];
  imageUrl: Maybe<Scalars['String']['output']>;
  metadata: Maybe<WorkMetadata>;
  posts: PostConnection;
  record: Maybe<Record>;
  recordCount: Maybe<Scalars['Int']['output']>;
  title: Maybe<Scalars['String']['output']>;
};


export type WorkEpisodeArgs = {
  episode: Scalars['Int']['input'];
};


export type WorkPostsArgs = {
  beforeId: InputMaybe<Scalars['ID']['input']>;
  count: InputMaybe<Scalars['Int']['input']>;
  episode: InputMaybe<Scalars['Int']['input']>;
};

export type WorkCredit = {
  __typename?: 'WorkCredit';
  type: Maybe<CreditType>;
  workId: Scalars['ID']['output'];
  workTitle: Scalars['String']['output'];
};

export type WorkMetadata = {
  __typename?: 'WorkMetadata';
  annUrl: Maybe<Scalars['String']['output']>;
  durationMinutes: Maybe<Scalars['Int']['output']>;
  namuwikiUrl: Maybe<Scalars['String']['output']>;
  periods: Maybe<Array<Scalars['String']['output']>>;
  schedules: Maybe<Array<WorkSchedule>>;
  source: Maybe<SourceType>;
  studioNames: Maybe<Array<Scalars['String']['output']>>;
  translatedJaWikipediaUrl: Maybe<Scalars['String']['output']>;
  websiteUrl: Maybe<Scalars['String']['output']>;
};

export type WorkSchedule = {
  __typename?: 'WorkSchedule';
  broadcasts: Maybe<Array<Scalars['String']['output']>>;
  country: Scalars['String']['output'];
  date: Maybe<Scalars['GraphQLTimestamp']['output']>;
  datePrecision: Maybe<DatePrecision>;
};

export type WorksChartItem = {
  __typename?: 'WorksChartItem';
  diff: Maybe<Scalars['Int']['output']>;
  rank: Scalars['Int']['output'];
  sign: Maybe<Scalars['Int']['output']>;
  work: Work;
};
