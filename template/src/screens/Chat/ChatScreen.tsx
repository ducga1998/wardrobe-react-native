import { useNavigation } from '@react-navigation/native';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  KeyboardAvoidingView,
  type ListRenderItemInfo,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  type ImagePickerResponse,
  launchCamera,
  launchImageLibrary,
} from 'react-native-image-picker';

import { type ChatMessage, useChat } from '@/hooks/useChat';
import { useTheme } from '@/theme';

import { IconByVariant } from '@/components/atoms';
import {
  AttachmentList,
  MarkdownText,
  SuggestionButtons,
  ToolCallList,
} from '@/components/chat';
import { SafeScreen } from '@/components/templates';

type ErrorDisplayProps = {
  readonly error: string;
  readonly onRetry: () => void;
};

const TOOL_LABELS: Record<string, string> = {
  add_body_reference: 'Adding body reference...',
  add_wardrobe_item: 'Adding to wardrobe...',
  body_list: 'Loading body references...',
  get_tryon_result: 'Checking try-on status...',
  tryon_highres: 'Generating high-res try-on...',
  tryon_preview: 'Creating try-on preview...',
  wardrobe_get_item: 'Getting item details...',
  wardrobe_search: 'Searching wardrobe...',
};

const SCROLL_DELAY = 100;
const KEYBOARD_OFFSET = 90;

function ChatScreen() {
  const { backgrounds, fonts, gutters, layout } = useTheme();
  const navigation = useNavigation();
  const {
    addAttachment,
    currentTool,
    error,
    isLoading,
    messages,
    pendingAttachments,
    removeAttachment,
    retryLastMessage,
    sendMessage,
  } = useChat();
  const [input, setInput] = useState('');
  const flatListReference = useRef<FlatList<ChatMessage>>(null);

  // Scroll to bottom when messages change
  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => {
        flatListReference.current?.scrollToEnd({ animated: true });
      }, SCROLL_DELAY);
    }
  }, [messages]);

  const handleSend = async () => {
    if ((!input.trim() && pendingAttachments.length === 0) || isLoading) {
      return;
    }
    const message = input;
    setInput('');
    await sendMessage(message, true);
  };

  const handleSuggestionPress = async (suggestion: string) => {
    if (isLoading) {
      return;
    }
    await sendMessage(suggestion, true);
  };

  const handleImagePickerResponse = useCallback(
    (response: ImagePickerResponse) => {
      if (response.didCancel) {
        return;
      }

      if (response.errorCode) {
        Alert.alert('Error', response.errorMessage ?? 'Failed to pick image');
        return;
      }

      const asset = response.assets?.[0];
      if (asset?.uri) {
        addAttachment({
          name: asset.fileName ?? `image-${Date.now()}.jpg`,
          size: asset.fileSize,
          type: asset.type ?? 'image/jpeg',
          uri: asset.uri,
        });
      }
    },
    [addAttachment],
  );

  const handleImagePickerPress = useCallback(() => {
    const handleCamera = () => {
      void (async () => {
        const result = await launchCamera({
          includeBase64: false,
          mediaType: 'photo',
          quality: 0.8,
        });
        handleImagePickerResponse(result);
      })();
    };

    const handleLibrary = () => {
      void (async () => {
        const result = await launchImageLibrary({
          includeBase64: false,
          mediaType: 'photo',
          quality: 0.8,
          selectionLimit: 1,
        });
        handleImagePickerResponse(result);
      })();
    };

    Alert.alert(
      'Add Image',
      'Choose how to add an image',
      [
        {
          onPress: handleCamera,
          text: 'Camera',
        },
        {
          onPress: handleLibrary,
          text: 'Photo Library',
        },
        {
          style: 'cancel',
          text: 'Cancel',
        },
      ],
      { cancelable: true },
    );
  }, [handleImagePickerResponse]);

  const renderEmptyState = () => (
    <View style={[layout.flex_1, layout.justifyCenter, layout.itemsCenter, gutters.paddingHorizontal_24, gutters.paddingVertical_32]}>
      <View style={[styles.emptyIconContainer, { backgroundColor: '#F7F7F8' }]}>
        <Text style={styles.emptyIcon}>W</Text>
      </View>
      <Text
        style={[
          fonts.size_22,
          fonts.bold,
          gutters.marginTop_20,
          { color: '#141416', textAlign: 'center' },
        ]}
      >
        Wardrobe Assistant
      </Text>
        <Text
          style={[
            fonts.size_16,
            gutters.marginTop_12,
            { color: '#23262F', lineHeight: 24, textAlign: 'center' },
          ]}
        >
          How can I help you with your style today?
        </Text>
      <View style={[gutters.marginTop_24, { maxWidth: 280 }]}>
        <Text style={[fonts.size_13, { color: '#9E9E9E', lineHeight: 20, textAlign: 'center' }]}>
          Try asking me to search your wardrobe, add new items, or create virtual try-ons.
        </Text>
      </View>
    </View>
  );

  const renderErrorDisplay = ({ error: errorMessage, onRetry }: ErrorDisplayProps) => (
    <View
      style={[
        layout.row,
        layout.itemsCenter,
        gutters.padding_12,
        gutters.marginHorizontal_20,
        gutters.marginBottom_8,
        styles.errorContainer,
        { backgroundColor: '#FFF5F5', borderColor: '#FFE5E5' },
      ]}
    >
      <View style={layout.flex_1}>
        <Text style={[fonts.size_13, { color: '#FF3B30' }]}>{errorMessage}</Text>
      </View>
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={onRetry}
        style={[
          styles.retryButton,
          gutters.marginLeft_12,
          { backgroundColor: '#FF3B30' },
        ]}
      >
        <Text style={[fonts.size_13, fonts.bold, { color: '#FFFFFF' }]}>Retry</Text>
      </TouchableOpacity>
    </View>
  );

  const renderMessage = ({ item }: ListRenderItemInfo<ChatMessage>) => {
    const isUser = item.role === 'user';
    const hasContent = Boolean(item.content);
    const isStreaming = Boolean(item.isStreaming);
    const hasToolCalls = item.toolCalls !== undefined && item.toolCalls.length > 0;
    const hasAttachments = item.attachments !== undefined && item.attachments.length > 0;

    return (
      <View
        style={[
          styles.messageRow,
          isUser ? layout.itemsEnd : layout.itemsStart,
          gutters.marginBottom_16,
        ]}
      >
        {/* Attachment thumbnails for user messages */}
        {hasAttachments && isUser ? (
          <View style={[layout.row, layout.wrap, gutters.gap_4, gutters.marginBottom_8]}>
            {item.attachments?.map((attachment) => (
              <Image
                key={attachment.id}
                source={{ uri: attachment.uri }}
                style={styles.messageThumbnail}
              />
            ))}
          </View>
        ) : undefined}

        {/* Message bubble */}
        <View
          style={[
            styles.messageBubble,
            isUser ? styles.userBubble : styles.assistantBubble,
            isUser
              ? { backgroundColor: '#141416' }
              : { backgroundColor: 'transparent' },
          ]}
        >
          {hasContent ? (
            <MarkdownText isUser={isUser}>
              {item.content}
            </MarkdownText>
          ) : isStreaming ? (
            <ActivityIndicator
              color={isUser ? '#FFFFFF' : '#1d1b20'}
              size="small"
            />
          ) : undefined}
        </View>

        {/* Tool call visualization */}
        {hasToolCalls && !isUser ? (
          <View style={[gutters.marginTop_8, { maxWidth: '80%' }]}>
            <ToolCallList
              currentTool={currentTool}
              toolCalls={item.toolCalls ?? []}
            />
          </View>
        ) : undefined}
      </View>
    );
  };

  const canSend = (input.trim() || pendingAttachments.length > 0) && !isLoading;

  return (
    <SafeScreen>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? KEYBOARD_OFFSET : 0}
        style={[layout.flex_1, backgrounds.systemBackground]}
      >
        {/* Header */}
        <View
          style={[
            layout.row,
            layout.justifyBetween,
            layout.itemsCenter,
            gutters.paddingHorizontal_20,
            gutters.paddingVertical_16,
            styles.header,
            { borderBottomColor: '#E5E5E5' },
          ]}
        >
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => {
              navigation.goBack();
            }}
            style={styles.headerIconButton}
          >
            <IconByVariant
              height={24}
              path="menu"
              stroke="#1d1b20"
              width={24}
            />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: '#1d1b20' }]}>
            Auxi
          </Text>
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => {
              // Profile navigation - can be implemented later
            }}
            style={styles.headerIconButton}
          >
            <IconByVariant
              height={24}
              path="user"
              stroke="#1d1b20"
              width={24}
            />
          </TouchableOpacity>
        </View>

        {/* Messages or Empty State */}
        {messages.length === 0 ? (
          renderEmptyState()
        ) : (
          <>
            <FlatList
              contentContainerStyle={[gutters.paddingVertical_16, { paddingBottom: 24 }]}
              data={messages}
              keyExtractor={(item) => item.id}
              onContentSizeChange={() => {
                flatListReference.current?.scrollToEnd({ animated: true });
              }}
              ref={flatListReference}
              renderItem={renderMessage}
              style={layout.flex_1}
            />
            {/* Suggestion Buttons */}
            {messages.length > 0 && !isLoading && (
              <SuggestionButtons
                onSuggestionPress={(suggestion) => {
                  void handleSuggestionPress(suggestion);
                }}
              />
            )}
          </>
        )}

        {/* Current Tool Indicator */}
        {currentTool ? (
          <View
            style={[
              layout.row,
              layout.itemsCenter,
              layout.justifyCenter,
              gutters.paddingHorizontal_20,
              gutters.paddingVertical_12,
              gutters.marginBottom_8,
            ]}
          >
            <ActivityIndicator color="#616161" size="small" />
            <Text
              style={[
                gutters.marginLeft_8,
                fonts.size_13,
                { color: '#616161' },
              ]}
            >
              {TOOL_LABELS[currentTool] ?? 'Processing...'}
            </Text>
          </View>
        ) : undefined}

        {/* Error Display with Retry */}
        {error ? (
          <View>
            {renderErrorDisplay({
              error,
              onRetry: () => {
                void retryLastMessage();
              },
            })}
          </View>
        ) : undefined}

        {/* Pending Attachments Preview */}
        {pendingAttachments.length > 0 ? (
          <View style={[gutters.paddingHorizontal_20, gutters.paddingTop_12]}>
            <AttachmentList
              attachments={pendingAttachments}
              onRemove={removeAttachment}
            />
          </View>
        ) : undefined}

        {/* Input Area */}
        <View
          style={[
            gutters.paddingHorizontal_20,
            gutters.paddingVertical_16,
            styles.inputContainer,
            {
              backgroundColor: '#FFFFFF',
              borderTopColor: '#E5E5E5',
            },
          ]}
        >
          <View style={[styles.inputWrapper, { backgroundColor: '#F7F7F8', borderColor: '#E5E5E5' }]}>
            {/* Microphone Icon */}
            <TouchableOpacity
              activeOpacity={0.7}
              style={styles.inputIcon}
            >
              <IconByVariant
                height={20}
                path="microphone"
                stroke="#1d1b20"
                width={20}
              />
            </TouchableOpacity>

            {/* Text Input */}
            <TextInput
              editable={!isLoading}
              maxLength={1000}
              multiline
              onChangeText={setInput}
              onSubmitEditing={() => {
                void handleSend();
              }}
              placeholder="Type message"
              placeholderTextColor="#9E9E9E"
              style={[
                styles.input,
                fonts.size_16,
                {
                  color: '#1d1b20',
                },
              ]}
              value={input}
            />

            {/* Image/Gallery Icon */}
            <TouchableOpacity
              activeOpacity={0.7}
              disabled={isLoading}
              onPress={handleImagePickerPress}
              style={styles.inputIcon}
            >
              <IconByVariant
                height={20}
                path="image"
                stroke={isLoading ? '#9E9E9E' : '#1d1b20'}
                width={20}
              />
            </TouchableOpacity>

            {/* Send Icon */}
            <TouchableOpacity
              activeOpacity={0.7}
              disabled={!canSend}
              onPress={() => {
                void handleSend();
              }}
              style={styles.sendIconButton}
            >
              {isLoading ? (
                <ActivityIndicator color={canSend ? '#1d1b20' : '#9E9E9E'} size="small" />
              ) : (
                <IconByVariant
                  height={20}
                  path="send"
                  stroke={canSend ? '#1d1b20' : '#9E9E9E'}
                  width={20}
                />
              )}
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  assistantBubble: {
    borderBottomLeftRadius: 0,
  },
  emptyIcon: {
    color: '#141416',
    fontSize: 32,
    fontWeight: '700',
  },
  emptyIconContainer: {
    alignItems: 'center',
    borderRadius: 40,
    height: 80,
    justifyContent: 'center',
    width: 80,
  },
  errorContainer: {
    borderRadius: 12,
    borderWidth: 1,
  },
  header: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
  },
  headerIconButton: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '500',
  },
  input: {
    flex: 1,
    maxHeight: 100,
    paddingHorizontal: 8,
    paddingVertical: 12,
  },
  inputContainer: {
    borderTopWidth: 1,
  },
  inputIcon: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  inputWrapper: {
    alignItems: 'center',
    borderRadius: 24,
    borderWidth: 1,
    flexDirection: 'row',
    paddingHorizontal: 4,
  },
  messageBubble: {
    borderRadius: 0,
    maxWidth: '100%',
    paddingHorizontal: 0,
    paddingVertical: 8,
  },
  messageRow: {
    paddingHorizontal: 20,
    width: '100%',
  },
  messageThumbnail: {
    borderRadius: 12,
    height: 64,
    width: 64,
  },
  retryButton: {
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  sendButton: {
    alignItems: 'center',
    borderRadius: 24,
    justifyContent: 'center',
    marginLeft: 8,
    minHeight: 44,
    minWidth: 44,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  sendIconButton: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  userBubble: {
    borderBottomRightRadius: 16,
    borderRadius: 16,
  },
});

export default ChatScreen;
