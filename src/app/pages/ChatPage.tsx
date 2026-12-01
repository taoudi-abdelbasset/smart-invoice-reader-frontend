import { useEffect, useMemo, useState } from "react";
import ConversationList from "../moduls/conversations/ConversationList";
import MembersPanel from "../moduls/conversations/MembersPanel";
import { useConversations } from "../moduls/conversations/useConversations";
import { useMembers } from "../moduls/conversations/useMembers";
import ChatWindow from "../moduls/messages/ChatWindow";
import { useMessages } from "../moduls/messages/useMessages";
import { fileService } from "../moduls/files/fileService";
import { useInvoices } from "../moduls/invoices/useInvoices";
import InvoiceTable from "../moduls/invoices/InvoiceTable";
import Navbar from "../components/Navbar";
import { getCurrentUser } from "../tools/currentUser";

export default function ChatPage() {
  const me = useMemo(() => getCurrentUser(), []);
  const [showMembers, setShowMembers] = useState(false);

  const {
    conversations,
    publicList,
    agents,
    activeSessionId,
    activeConversation,
    loading,
    error,
    selectConversation,
    reloadPublic,
    createConversation,
    deleteConversation,
    joinConversation,
    leaveConversation,
  } = useConversations();

  const {
    messages,
    activeTasks,
    loading: messagesLoading,
    sending,
    error: messagesError,
    sendMessage,
    stopAgents,
    refresh,
  } = useMessages(activeSessionId);

  const {
    invoices,
    loading: invoicesLoading,
    error: invoicesError,
    reload: reloadInvoices,
  } = useInvoices(activeSessionId);

  const lastId = messages[messages.length - 1]?.id;

  const {
    members,
    error: membersError,
    addAgent,
    removeMember,
  } = useMembers(activeSessionId, lastId);

  // agents save invoices in the background: reload when anything new arrives
  useEffect(() => {
    reloadInvoices();
  }, [lastId, reloadInvoices]);

  async function handleUpload(file: File) {
    if (!activeSessionId) return;
    await fileService.upload(activeSessionId, file);
    refresh(); // the agent answers later, poll quickly for a while
  }

  const isOwner = activeConversation?.user_id === me?.id;
  const canAddAgent =
    !!activeConversation &&
    (activeConversation.visibility === "public" || isOwner);

  const shownError = error || messagesError || invoicesError || membersError;

  if (loading)
    return (
      <div className="min-vh-100 d-flex justify-content-center align-items-center">
        <div className="spinner-border" />
      </div>
    );

  return (
    <>
      <Navbar />

      <div
        className="container-fluid bg-light"
        style={{ height: "calc(100vh - 56px)" }}
      >
        {shownError && (
          <div className="alert alert-danger py-2 mt-3 mb-0">{shownError}</div>
        )}

        <div className="row h-100 py-3 g-3">
          <div className="col-md-3 col-lg-3 h-100" style={{ minHeight: 0 }}>
            <ConversationList
              conversations={conversations}
              publicList={publicList}
              agents={agents}
              activeSessionId={activeSessionId}
              currentUserId={me?.id}
              onSelect={selectConversation}
              onCreate={createConversation}
              onDelete={deleteConversation}
              onLeave={leaveConversation}
              onJoin={joinConversation}
              onOpenPublic={reloadPublic}
            />
          </div>

          <div className="col-md-9 col-lg-5 h-100" style={{ minHeight: 0 }}>
            <div className="card shadow-sm h-100">
              {activeConversation ? (
                <>
                  <div className="card-header bg-white d-flex justify-content-between align-items-center">
                    <h5 className="mb-0 text-truncate">
                      {activeConversation.visibility === "public" ? "🌐" : "🔒"}{" "}
                      {activeConversation.title ?? "Untitled"}
                    </h5>
                    <button
                      className="btn btn-sm btn-outline-secondary"
                      onClick={() => setShowMembers((s) => !s)}
                    >
                      Members ({members.length})
                    </button>
                  </div>

                  {showMembers && (
                    <div
                      className="border-bottom p-2 overflow-auto"
                      style={{ maxHeight: 240 }}
                    >
                      <MembersPanel
                        members={members}
                        agents={agents}
                        isOwner={!!isOwner}
                        canAddAgent={canAddAgent}
                        onAddAgent={addAgent}
                        onRemove={removeMember}
                      />
                    </div>
                  )}

                  <div
                    className="card-body d-flex flex-column"
                    style={{ minHeight: 0 }}
                  >
                    {messagesLoading ? (
                      <div className="m-auto spinner-border" />
                    ) : (
                      <ChatWindow
                        messages={messages}
                        activeTasks={activeTasks}
                        sending={sending}
                        currentUserId={me?.id}
                        onSend={sendMessage}
                        onUpload={handleUpload}
                        onStop={stopAgents}
                      />
                    )}
                  </div>
                </>
              ) : (
                <div className="card-body d-flex align-items-center justify-content-center text-muted">
                  Select, create or join a conversation
                </div>
              )}
            </div>
          </div>

          <div className="col-12 col-lg-4 h-100" style={{ minHeight: 0 }}>
            <div className="card shadow-sm h-100">
              <div className="card-header bg-white d-flex justify-content-between align-items-center">
                <h5 className="mb-0">Your invoices</h5>
                <span className="badge text-bg-secondary">
                  {invoices.length}
                </span>
              </div>
              <div className="card-body overflow-auto p-2">
                {!activeConversation ? (
                  <p className="text-muted text-center my-4">
                    No conversation selected
                  </p>
                ) : invoicesLoading ? (
                  <div className="text-center my-4">
                    <div className="spinner-border" />
                  </div>
                ) : (
                  <InvoiceTable invoices={invoices} />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
